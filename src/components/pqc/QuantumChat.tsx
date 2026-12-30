import React, { useState, useRef, useEffect, useCallback } from 'react';
import DataHandlingNotice from '../DataHandlingNotice';
import { motion } from 'motion/react';
import {
  MessageSquare,
  Send,
  Lock,
  ShieldCheck,
  Cpu,
  Zap,
  Terminal,
  User,
  Bot,
  Plus,
  Key as KeyIcon,
  ChevronRight,
  Copy,
  Check,
  ArrowLeft,
  Loader2,
  RefreshCcw,
  Users,
  AlertTriangle,
  Fingerprint,
  X,
} from 'lucide-react';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';
import { useTranslation } from '../../lib/TranslationContext';
import {
  generateClientMlKemKeyPair,
  encryptE2EERoomMessage,
  decryptE2EERoomMessage,
  signEncryptedChatMessage,
  verifyEncryptedChatMessage,
  computeSafetyVerificationCode,
  ChatPeerPublic,
  EncryptedWireMessage,
  SafetyVerificationResult,
} from '../../lib/pqc/e2eeChatCrypto';
import { zeroizeBuffer } from '../../lib/pqc/zeroTraceMemory';
import { isBackendUnavailableError } from '../../lib/pqc/clientPqcFallback';
import {
  createFirestorePqcRoom,
  ensureFirestoreChatSession,
  isFirestoreChatAvailable,
  joinFirestorePqcRoom,
  leaveFirestorePqcRoom,
  rotateFirestoreInviteCode,
  sendFirestoreEncryptedMessage,
  subscribeFirestorePqcRoom,
} from '../../lib/pqc/firestoreChatRelay';

interface UiChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  systemKind?: 'created' | 'authorized';
  roomCode?: string;
  kemCipherPreview?: string;
  isEncrypted?: boolean;
  signatureVerified?: boolean | null;
  decryptError?: string;
  timestamp?: string;
}

export default function QuantumChat({ onBack: _onBack }: { onBack?: (forceHome?: boolean) => void }) {
  const { t } = useTranslation();

  const [view, setView] = useState<'lobby' | 'chat'>('lobby');
  const [wizardStep, setWizardStep] = useState<'choose' | 'join'>('choose');

  const [roomId, setRoomId] = useState<string | null>(null);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [myPeerId, setMyPeerId] = useState<string | null>(null);
  const [myPeerToken, setMyPeerToken] = useState<string | null>(null);
  const [peers, setPeers] = useState<ChatPeerPublic[]>([]);
  const [messages, setMessages] = useState<UiChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isRotatingCode, setIsRotatingCode] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedSafetyCode, setCopiedSafetyCode] = useState(false);
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [safetyCode, setSafetyCode] = useState<SafetyVerificationResult | null>(null);
  const [verifiedPeerIds, setVerifiedPeerIds] = useState<Record<string, boolean>>({});
  const [lobbyError, setLobbyError] = useState<string | null>(null);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [cloudRelayReady, setCloudRelayReady] = useState(() => isFirestoreChatAvailable());
  const [transportMode, setTransportMode] = useState<'socket' | 'firestore'>('socket');

  const socketRef = useRef<Socket | null>(null);
  const firestoreUnsubRef = useRef<(() => void) | null>(null);
  const transportModeRef = useRef<'socket' | 'firestore'>('socket');
  const mySecretKeyRef = useRef<Uint8Array | null>(null);
  const mySigningSecretKeyRef = useRef<Uint8Array | null>(null);
  const myPeerIdRef = useRef<string | null>(null);
  const roomIdRef = useRef<string | null>(null);
  const peerTokenRef = useRef<string | null>(null);
  const peersRef = useRef<ChatPeerPublic[]>([]);
  const wireMessagesRef = useRef<Map<string, EncryptedWireMessage>>(new Map());
  const seenMessageIdsRef = useRef<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement>(null);
  const joinCodeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    transportModeRef.current = transportMode;
  }, [transportMode]);

  useEffect(() => {
    myPeerIdRef.current = myPeerId;
    roomIdRef.current = roomId;
    peerTokenRef.current = myPeerToken;
  }, [myPeerId, roomId, myPeerToken]);

  useEffect(() => {
    peersRef.current = peers;
    if (peers.length === 0) {
      setSafetyCode(null);
      return;
    }
    let cancelled = false;
    void computeSafetyVerificationCode(peers).then((res) => {
      if (!cancelled) setSafetyCode(res);
    });
    // Re-evaluate ML-DSA-65 signature verification for previously arrived messages when peer list updates
    setMessages((prev) =>
      prev.map((m) => {
        if (!m.isEncrypted || m.signatureVerified !== null) return m;
        const wire = wireMessagesRef.current.get(m.id);
        const sender = peers.find((p) => p.peerId === m.senderId);
        if (!wire?.signature || !sender?.signingPublicKey) return m;
        return {
          ...m,
          signatureVerified: verifyEncryptedChatMessage({
            wireMessage: wire,
            senderSigningPublicKeyHex: sender.signingPublicKey,
          }),
        };
      })
    );
    return () => {
      cancelled = true;
    };
  }, [peers]);

  const scrubLocalSessionKeys = useCallback(() => {
    if (mySecretKeyRef.current) {
      zeroizeBuffer(mySecretKeyRef.current);
      mySecretKeyRef.current = null;
    }
    if (mySigningSecretKeyRef.current) {
      zeroizeBuffer(mySigningSecretKeyRef.current);
      mySigningSecretKeyRef.current = null;
    }
    wireMessagesRef.current.clear();
    seenMessageIdsRef.current.clear();
  }, []);

  const decryptIncomingWireMessage = useCallback(
    async (wireMsg: EncryptedWireMessage, peerListOverride?: ChatPeerPublic[]): Promise<UiChatMessage> => {
      wireMessagesRef.current.set(wireMsg.id, wireMsg);
      const activePeers = peerListOverride ?? peersRef.current;
      const senderPeer = activePeers.find((p) => p.peerId === wireMsg.senderPeerId);
      const signatureVerified = verifyEncryptedChatMessage({
        wireMessage: wireMsg,
        senderSigningPublicKeyHex: senderPeer?.signingPublicKey,
      });

      const activePeerId = myPeerIdRef.current;
      const skBytes = mySecretKeyRef.current;
      if (!activePeerId || !skBytes) {
        return {
          id: wireMsg.id,
          senderId: wireMsg.senderPeerId,
          senderName: wireMsg.senderName,
          content: '[Chiave privata locale non disponibile]',
          isEncrypted: true,
          signatureVerified,
          decryptError: 'Chiave privata assente',
          timestamp: wireMsg.timestamp,
        };
      }

      try {
        const { plaintext, kemCiphertextHexPreview } = await decryptE2EERoomMessage({
          wireMessage: wireMsg,
          myPeerId: activePeerId,
          mySecretKeyBytes: skBytes,
        });
        return {
          id: wireMsg.id,
          senderId: wireMsg.senderPeerId,
          senderName: wireMsg.senderName,
          content: plaintext,
          kemCipherPreview: kemCiphertextHexPreview,
          isEncrypted: true,
          signatureVerified,
          timestamp: wireMsg.timestamp,
        };
      } catch (err: any) {
        const hasEnvelope = Boolean(wireMsg.envelopes?.[activePeerId]);
        return {
          id: wireMsg.id,
          senderId: wireMsg.senderPeerId,
          senderName: wireMsg.senderName,
          content: hasEnvelope
            ? '[Impossibile decifrare questo messaggio con la chiave locale corrente]'
            : '[Messaggio cifrato prima del tuo ingresso: Forward Secrecy attiva, chiave non incapsulata per questo dispositivo]',
          isEncrypted: true,
          signatureVerified,
          decryptError: err?.message || 'Decapsulamento ML-KEM fallito',
          timestamp: wireMsg.timestamp,
        };
      }
    },
    []
  );

  // Real-time Socket.IO connection
  useEffect(() => {
    const sock = io({ reconnectionAttempts: 2, timeout: 3000 });
    socketRef.current = sock;

    sock.on('connect', () => {
      if (transportModeRef.current === 'firestore') return;
      setSocketConnected(true);
      if (roomIdRef.current && myPeerIdRef.current && peerTokenRef.current) {
        sock.emit('join-room', {
          roomId: roomIdRef.current,
          peerId: myPeerIdRef.current,
          peerToken: peerTokenRef.current,
        });
      }
    });

    sock.on('disconnect', () => {
      if (transportModeRef.current === 'socket') {
        setSocketConnected(false);
      }
    });

    sock.on('room-error', (payload: { error?: string }) => {
      if (payload?.error) setRoomError(payload.error);
    });

    sock.on('peers-updated', (payload: { peers: ChatPeerPublic[] }) => {
      if (Array.isArray(payload?.peers)) {
        setPeers(payload.peers);
      }
    });

    sock.on('new-message', async (wireMsg: EncryptedWireMessage) => {
      if (!wireMsg?.id || seenMessageIdsRef.current.has(wireMsg.id)) return;
      seenMessageIdsRef.current.add(wireMsg.id);
      const uiMsg = await decryptIncomingWireMessage(wireMsg);
      setMessages((prev) => (prev.some((m) => m.id === uiMsg.id) ? prev : [...prev, uiMsg]));
    });

    return () => {
      if (firestoreUnsubRef.current) {
        firestoreUnsubRef.current();
        firestoreUnsubRef.current = null;
      }
      if (transportModeRef.current === 'firestore' && roomIdRef.current && myPeerIdRef.current) {
        void leaveFirestorePqcRoom(roomIdRef.current, myPeerIdRef.current);
      }
      sock.emit('leave-room');
      sock.close();
      socketRef.current = null;
      scrubLocalSessionKeys();
    };
  }, [decryptIncomingWireMessage, scrubLocalSessionKeys]);

  useEffect(() => {
    if (isFirestoreChatAvailable()) {
      setCloudRelayReady(true);
      return;
    }
    void ensureFirestoreChatSession()
      .then(() => {
        setCloudRelayReady(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const attachFirestoreRoomListeners = useCallback(
    (targetRoomId: string) => {
      if (firestoreUnsubRef.current) {
        firestoreUnsubRef.current();
        firestoreUnsubRef.current = null;
      }
      firestoreUnsubRef.current = subscribeFirestorePqcRoom({
        roomId: targetRoomId,
        onPeers: (updatedPeers) => {
          setPeers(updatedPeers);
        },
        onMessage: async (wireMsg) => {
          if (!wireMsg?.id || seenMessageIdsRef.current.has(wireMsg.id)) return;
          seenMessageIdsRef.current.add(wireMsg.id);
          const uiMsg = await decryptIncomingWireMessage(wireMsg);
          setMessages((prev) => (prev.some((m) => m.id === uiMsg.id) ? prev : [...prev, uiMsg]));
        },
        onError: (errMsg) => {
          setRoomError(errMsg);
        },
      });
    },
    [decryptIncomingWireMessage]
  );

  const createRoom = async () => {
    setLobbyError(null);
    setRoomError(null);
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setLobbyError('Connessione internet assente: la Chat P2P PQC richiede la rete per collegare i partecipanti.');
      return;
    }
    setIsCreating(true);
    try {
      scrubLocalSessionKeys();
      // Generate real FIPS 203 ML-KEM-768 + FIPS 204 ML-DSA-65 identity keys purely in browser RAM
      const kp = await generateClientMlKemKeyPair();
      mySecretKeyRef.current = kp.secretKeyBytes;
      mySigningSecretKeyRef.current = kp.signingSecretKeyBytes;

      let useFirestoreFallback = false;
      let serverData: any = null;
      try {
        const response = await axios.post(
          '/api/pqc/chat/create-room',
          {
            publicKey: kp.publicKeyHex,
            signingPublicKey: kp.signingPublicKeyHex,
          },
          { timeout: 5000 }
        );
        if (response.data && response.data.roomId) {
          serverData = response.data;
        } else {
          useFirestoreFallback = true;
        }
      } catch (err: any) {
        if (isBackendUnavailableError(err)) {
          useFirestoreFallback = true;
        } else {
          throw err;
        }
      }

      if (!useFirestoreFallback && serverData) {
        const {
          roomId: newRoomId,
          inviteCode: newInviteCode,
          peerId: newPeerId,
          peerToken: newPeerToken,
          peers: initialPeers,
        } = serverData;

        setTransportMode('socket');
        transportModeRef.current = 'socket';
        myPeerIdRef.current = newPeerId;
        roomIdRef.current = newRoomId;
        peerTokenRef.current = newPeerToken;

        setRoomId(newRoomId);
        setInviteCode(newInviteCode);
        setMyPeerId(newPeerId);
        setMyPeerToken(newPeerToken);
        setPeers(initialPeers || []);
        setView('chat');

        if (socketRef.current && !socketRef.current.connected) {
          socketRef.current.connect();
        }
        socketRef.current?.emit('join-room', {
          roomId: newRoomId,
          peerId: newPeerId,
          peerToken: newPeerToken,
        });

        setMessages([
          {
            id: 'sys-created',
            senderId: 'system',
            senderName: 'SYSTEM',
            systemKind: 'created',
            roomCode: newInviteCode,
            content: `Sessione E2EE creata (ID #${newRoomId}). Condividi il codice invito: ${newInviteCode}.`,
            isEncrypted: false,
          },
        ]);
        return;
      }

      const fsRoom = await createFirestorePqcRoom({
        publicKeyHex: kp.publicKeyHex,
        signingPublicKeyHex: kp.signingPublicKeyHex,
      });

      setTransportMode('firestore');
      transportModeRef.current = 'firestore';
      setSocketConnected(true);
      socketRef.current?.disconnect();

      myPeerIdRef.current = fsRoom.peerId;
      roomIdRef.current = fsRoom.roomId;
      peerTokenRef.current = null;

      setRoomId(fsRoom.roomId);
      setInviteCode(fsRoom.inviteCode);
      setMyPeerId(fsRoom.peerId);
      setMyPeerToken(null);
      setPeers(fsRoom.peers);
      setView('chat');

      attachFirestoreRoomListeners(fsRoom.roomId);

      setMessages([
        {
          id: 'sys-created',
          senderId: 'system',
          senderName: 'SYSTEM',
          systemKind: 'created',
          roomCode: fsRoom.inviteCode,
          content: `Sessione E2EE Cloud Firestore creata (ID #${fsRoom.roomId}). Condividi il codice invito: ${fsRoom.inviteCode}.`,
          isEncrypted: false,
        },
      ]);
    } catch (error: any) {
      scrubLocalSessionKeys();
      setLobbyError(error?.response?.data?.error || error?.message || 'Impossibile creare la stanza E2EE.');
    } finally {
      setIsCreating(false);
    }
  };

  const joinWithCode = async () => {
    const cleanCode = joinCode.trim().toUpperCase();
    if (!cleanCode) return;
    setLobbyError(null);
    setRoomError(null);
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setLobbyError('Connessione internet assente: la Chat P2P PQC richiede la rete per entrare in una stanza.');
      return;
    }
    setIsJoining(true);

    try {
      scrubLocalSessionKeys();
      const kp = await generateClientMlKemKeyPair();
      mySecretKeyRef.current = kp.secretKeyBytes;
      mySigningSecretKeyRef.current = kp.signingSecretKeyBytes;

      let useFirestoreFallback = false;
      let serverData: any = null;
      try {
        const response = await axios.post(
          '/api/pqc/chat/validate-code',
          {
            code: cleanCode,
            publicKey: kp.publicKeyHex,
            signingPublicKey: kp.signingPublicKeyHex,
          },
          { timeout: 5000 }
        );
        if (response.data && response.data.roomId) {
          serverData = response.data;
        } else {
          useFirestoreFallback = true;
        }
      } catch (err: any) {
        if (isBackendUnavailableError(err)) {
          useFirestoreFallback = true;
        } else {
          throw err;
        }
      }

      if (!useFirestoreFallback && serverData) {
        const {
          roomId: joinedRoomId,
          inviteCode: roomInviteCode,
          peerId: newPeerId,
          peerToken: newPeerToken,
          peers: currentPeers,
          encryptedHistory,
        } = serverData;

        setTransportMode('socket');
        transportModeRef.current = 'socket';
        myPeerIdRef.current = newPeerId;
        roomIdRef.current = joinedRoomId;
        peerTokenRef.current = newPeerToken;

        setRoomId(joinedRoomId);
        setInviteCode(roomInviteCode);
        setMyPeerId(newPeerId);
        setMyPeerToken(newPeerToken);
        setPeers(currentPeers || []);
        setView('chat');

        if (socketRef.current && !socketRef.current.connected) {
          socketRef.current.connect();
        }
        socketRef.current?.emit('join-room', {
          roomId: joinedRoomId,
          peerId: newPeerId,
          peerToken: newPeerToken,
        });

        const historyUi: UiChatMessage[] = [
          {
            id: 'sys-joined',
            senderId: 'system',
            senderName: 'SYSTEM',
            systemKind: 'authorized',
            roomCode: joinedRoomId,
            content: `Accesso E2EE autorizzato (Stanza #${joinedRoomId}). Chiave ML-KEM-768 generata localmente nel browser.`,
            isEncrypted: false,
          },
        ];

        if (Array.isArray(encryptedHistory)) {
          for (const wireMsg of encryptedHistory as EncryptedWireMessage[]) {
            seenMessageIdsRef.current.add(wireMsg.id);
            historyUi.push(await decryptIncomingWireMessage(wireMsg, currentPeers || []));
          }
        }

        setMessages(historyUi);
        return;
      }

      const fsJoined = await joinFirestorePqcRoom({
        inviteCode: cleanCode,
        publicKeyHex: kp.publicKeyHex,
        signingPublicKeyHex: kp.signingPublicKeyHex,
      });

      setTransportMode('firestore');
      transportModeRef.current = 'firestore';
      setSocketConnected(true);
      socketRef.current?.disconnect();

      myPeerIdRef.current = fsJoined.peerId;
      roomIdRef.current = fsJoined.roomId;
      peerTokenRef.current = null;

      setRoomId(fsJoined.roomId);
      setInviteCode(fsJoined.inviteCode);
      setMyPeerId(fsJoined.peerId);
      setMyPeerToken(null);
      setPeers(fsJoined.peers);
      setView('chat');

      const historyUi: UiChatMessage[] = [
        {
          id: 'sys-joined',
          senderId: 'system',
          senderName: 'SYSTEM',
          systemKind: 'authorized',
          roomCode: fsJoined.roomId,
          content: `Accesso E2EE Cloud Firestore autorizzato (Stanza #${fsJoined.roomId}). Chiave ML-KEM-768 generata localmente nel browser.`,
          isEncrypted: false,
        },
      ];

      for (const wireMsg of fsJoined.encryptedHistory) {
        seenMessageIdsRef.current.add(wireMsg.id);
        historyUi.push(await decryptIncomingWireMessage(wireMsg, fsJoined.peers));
      }

      setMessages(historyUi);
      attachFirestoreRoomListeners(fsJoined.roomId);
    } catch (error: any) {
      scrubLocalSessionKeys();
      setLobbyError(error?.response?.data?.error || error?.message || t('chat_invalid_code'));
    } finally {
      setIsJoining(false);
    }
  };

  const rotateInviteCode = async () => {
    if (!roomId || !myPeerId) return;
    setIsRotatingCode(true);
    try {
      if (transportMode === 'firestore') {
        const newCode = await rotateFirestoreInviteCode({
          roomId,
          oldInviteCode: inviteCode || '',
        });
        setInviteCode(newCode);
      } else {
        if (!myPeerToken) return;
        const response = await axios.post('/api/pqc/chat/rotate-invite', {
          roomId,
          peerId: myPeerId,
          peerToken: myPeerToken,
        });
        if (response.data?.inviteCode) {
          setInviteCode(response.data.inviteCode);
        }
      }
    } catch (error: any) {
      setRoomError(error?.response?.data?.error || error?.message || 'Impossibile rigenerare il codice.');
    } finally {
      setIsRotatingCode(false);
    }
  };

  const handleLeaveRoom = () => {
    if (firestoreUnsubRef.current) {
      firestoreUnsubRef.current();
      firestoreUnsubRef.current = null;
    }
    if (transportModeRef.current === 'firestore' && roomId && myPeerId) {
      void leaveFirestorePqcRoom(roomId, myPeerId);
    }
    socketRef.current?.emit('leave-room');
    scrubLocalSessionKeys();
    setTransportMode('socket');
    transportModeRef.current = 'socket';
    setSocketConnected(Boolean(socketRef.current?.connected));
    setView('lobby');
    setWizardStep('choose');
    setJoinCode('');
    setLobbyError(null);
    setRoomId(null);
    setInviteCode(null);
    setMyPeerId(null);
    setMyPeerToken(null);
    setPeers([]);
    setMessages([]);
    setShowSafetyModal(false);
    setVerifiedPeerIds({});
    setSafetyCode(null);
    setRoomError(null);
  };

  const handleSend = async () => {
    const plaintext = inputValue.trim();
    if (!plaintext || !roomId || !myPeerId || isSending) return;

    setIsSending(true);
    setRoomError(null);
    try {
      const messageId =
        typeof window.crypto?.randomUUID === 'function'
          ? window.crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

      const targetPeers = peers.length > 0 ? peers : [];

      const { iv, ciphertext, envelopes } = await encryptE2EERoomMessage({
        plaintext,
        roomId,
        messageId,
        senderPeerId: myPeerId,
        peers: targetPeers,
      });

      const signature = mySigningSecretKeyRef.current
        ? signEncryptedChatMessage({
            roomId,
            messageId,
            senderPeerId: myPeerId,
            iv,
            ciphertext,
            signingSecretKeyBytes: mySigningSecretKeyRef.current,
          })
        : undefined;

      if (transportMode === 'firestore') {
        const myPeer = targetPeers.find((p) => p.peerId === myPeerId);
        await sendFirestoreEncryptedMessage({
          roomId,
          messageId,
          senderPeerId: myPeerId,
          senderName: myPeer?.name || `Nodo_${myPeerId.slice(0, 4).toUpperCase()}`,
          iv,
          ciphertext,
          envelopes,
          signature,
        });
      } else {
        socketRef.current?.emit('send-message', {
          roomId,
          id: messageId,
          iv,
          ciphertext,
          envelopes,
          signature,
        });
      }

      setInputValue('');
    } catch (error: any) {
      setRoomError(error?.message || 'Errore durante la cifratura E2EE del messaggio.');
    } finally {
      setIsSending(false);
    }
  };

  const copyInviteCode = () => {
    if (!inviteCode) return;
    navigator.clipboard.writeText(inviteCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  if (view === 'lobby') {
    const isCloudReady = cloudRelayReady || isFirestoreChatAvailable();
    const goToStep = (next: 'choose' | 'join') => {
      setLobbyError(null);
      if (next === 'choose') {
        setJoinCode('');
      }
      setWizardStep(next);
    };

    const handleJoinAttempt = () => {
      if (!joinCode.trim()) {
        setLobbyError('Inserisci il codice invito della stanza per partecipare.');
        joinCodeInputRef.current?.focus();
        return;
      }
      void joinWithCode();
    };

    return (
      <div className="flex-1 min-h-0 w-full max-w-4xl mx-auto flex flex-col overflow-y-auto scrollbar-hide px-1 py-2">
        <div className="w-full space-y-5 my-auto">
          {/* Compact Top Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="p-3 bg-black/50 border border-quantum-primary/30 rounded-2xl shrink-0">
                <MessageSquare className="w-7 h-7 text-quantum-primary" />
              </div>
              <div className="min-w-0">
                <h2 className="text-2xl sm:text-3xl font-display font-black text-white uppercase tracking-tight leading-none">
                  Quantum <span className="text-quantum-primary">{t('chat_title')}</span>
                </h2>
                <p className="text-[11px] text-gray-400 font-mono mt-1 break-words">
                  Protocollo Ibrido · Modello Migrazione PQC · ML-KEM-768 + ML-DSA-65 (FIPS 204) + AES-256-GCM
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono text-gray-400 shrink-0">
              <span
                className={`w-2 h-2 rounded-full ${
                  socketConnected
                    ? 'bg-emerald-400'
                    : isCloudReady
                    ? 'bg-cyan-400'
                    : 'bg-amber-400'
                }`}
              />
              <span>
                {socketConnected
                  ? 'Relay Socket.IO attivo'
                  : isCloudReady
                  ? 'Relay Cloud Firestore pronto'
                  : 'Relay Cloud Firestore automatico'}
              </span>
            </div>
          </div>

          <DataHandlingNotice noticeKey="chat" compact />

          {lobbyError && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2.5 text-xs font-mono text-red-200">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{lobbyError}</span>
            </div>
          )}

          {/* Step 1: Choose Create (1-click) vs Join with Code */}
          {wizardStep === 'choose' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs font-mono text-gray-400">
                <span>Scegli come iniziare</span>
                <span className="hidden sm:inline text-gray-500">
                  Zero Plaintext Relay · Chiave in RAM locale
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                <button
                  type="button"
                  onClick={createRoom}
                  disabled={isCreating}
                  className="min-w-0 bg-black/60 border border-quantum-primary/30 hover:border-quantum-primary/70 disabled:opacity-60 rounded-2xl p-6 flex flex-col justify-between gap-6 text-left transition-all group cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-quantum-primary/10 border border-quantum-primary/25 flex items-center justify-center group-hover:scale-105 transition-transform">
                      {isCreating ? (
                        <Loader2 className="w-6 h-6 text-quantum-primary animate-spin" />
                      ) : (
                        <Plus className="w-6 h-6 text-quantum-primary" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-display font-bold text-white uppercase tracking-wide">
                        {t('chat_new_session')}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-400 mt-1.5 leading-relaxed">
                        Apri subito una nuova stanza cifrata e ottieni il codice invito da inviare a chi vuoi invitare.
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono font-bold text-quantum-primary uppercase tracking-wider">
                    <span className="whitespace-nowrap">
                      {isCreating ? 'Creazione in corso...' : 'Crea nuova chat'}
                    </span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => goToStep('join')}
                  disabled={isCreating}
                  className="min-w-0 bg-black/60 border border-white/15 hover:border-cyan-400/60 disabled:opacity-60 rounded-2xl p-6 flex flex-col justify-between gap-6 text-left transition-all group cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/15 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <KeyIcon className="w-6 h-6 text-cyan-300" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-display font-bold text-white uppercase tracking-wide">
                        Partecipa con codice
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-400 mt-1.5 leading-relaxed">
                        Hai ricevuto un codice invito? Ti basta inserire solo il codice per entrare nella chat.
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
                    <span className="whitespace-nowrap">Inserisci codice</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Join Room with Code Only */}
          {wizardStep === 'join' && (
            <div className="bg-black/60 border border-white/15 rounded-2xl p-5 sm:p-6 space-y-5 overflow-hidden">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-cyan-300">
                    Accesso rapido · Solo codice invito
                  </p>
                  <h3 className="text-base sm:text-lg font-display font-bold text-white uppercase tracking-wide mt-0.5">
                    Inserisci il codice ricevuto
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => goToStep('choose')}
                  disabled={isJoining}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-gray-300 hover:text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Indietro</span>
                </button>
              </div>

              <div>
                <label className="text-xs font-mono text-gray-200 font-bold block mb-1.5">
                  Codice invito stanza
                </label>
                <input
                  ref={joinCodeInputRef}
                  type="text"
                  autoFocus
                  placeholder="Es. A7K9P2"
                  value={joinCode}
                  onChange={(e) => {
                    setJoinCode(e.target.value.toUpperCase());
                    if (lobbyError) setLobbyError(null);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handleJoinAttempt()}
                  className="w-full bg-white/[0.03] border border-white/15 rounded-xl px-4 py-3.5 text-base sm:text-lg text-white uppercase tracking-[0.28em] font-mono focus:ring-2 focus:ring-quantum-primary/50 outline-none transition-all placeholder:text-gray-600 placeholder:tracking-normal"
                />
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-[11px] font-mono text-gray-400">
                  La chiave E2EE locale viene generata automaticamente al tuo ingresso.
                </p>
                <button
                  type="button"
                  onClick={handleJoinAttempt}
                  disabled={!joinCode.trim() || isJoining}
                  className="px-6 py-3 bg-quantum-primary text-black text-xs font-black uppercase tracking-wider rounded-xl hover:bg-cyan-300 transition-all disabled:opacity-30 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,242,255,0.25)] cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  {isJoining ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Connessione...</span>
                    </>
                  ) : (
                    <>
                      <span>{t('chat_enter_btn')} nella chat</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 h-full w-full max-w-5xl mx-auto flex flex-col bg-black/70 backdrop-blur-3xl border border-white/10 rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_20px_70px_rgba(0,0,0,0.5)] relative">
      {/* Header */}
      <div className="shrink-0 p-3 sm:p-4 bg-white/[0.02] border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 relative z-20">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={handleLeaveRoom}
            className="p-2 sm:p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-gray-400 hover:text-white cursor-pointer shrink-0"
            title="Esci e azzera chiave locale"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-xl bg-quantum-primary/10 border border-quantum-primary/20 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-quantum-primary" />
                <div
                  className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ${
                    socketConnected ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-amber-500'
                  }`}
                />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-white font-display font-black uppercase tracking-wider text-xs sm:text-sm whitespace-nowrap">
                  {t('chat_secure_session')}
                </h3>
                <span className="px-1.5 py-0.5 bg-quantum-primary/15 text-quantum-primary text-[10px] font-mono font-bold rounded border border-quantum-primary/20 tracking-wider">
                  #{roomId}
                </span>
                <span className="px-2 py-0.5 rounded border text-[10px] font-mono font-bold flex items-center gap-1 bg-white/5 text-cyan-300 border-white/15 whitespace-nowrap shrink-0">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>ML-KEM-768 + ML-DSA-65</span>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-[10px] font-mono min-w-0">
                <span className="inline-flex items-center gap-1 text-emerald-400 uppercase font-bold whitespace-nowrap shrink-0">
                  <Users className="w-3 h-3" />
                  {peers.length} {peers.length === 1 ? 'Nodo attivo' : 'Nodi attivi'}
                </span>
                <span className="text-gray-500 truncate max-w-[200px] sm:max-w-[260px]">
                  ({peers.map((p) => (p.peerId === myPeerId ? `${p.name} (Tu)` : p.name)).join(', ')})
                </span>
                <button
                  id="chat-verify-safety-code-btn"
                  type="button"
                  onClick={() => setShowSafetyModal(true)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-mono font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    peers.some((p) => p.peerId !== myPeerId && verifiedPeerIds[p.peerId])
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                      : 'bg-white/5 hover:bg-quantum-primary/15 border-white/15 hover:border-quantum-primary/40 text-cyan-300'
                  }`}
                  title="Confronta il codice di sicurezza o le emoji con i partecipanti per verificare l'identità reale"
                >
                  <Fingerprint className="w-3 h-3" />
                  <span>
                    {peers.some((p) => p.peerId !== myPeerId && verifiedPeerIds[p.peerId])
                      ? 'Identità verificata'
                      : 'Verifica codice di sicurezza'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Invite Code Sharing Bar */}
        {inviteCode && (
          <div className="flex items-center justify-between sm:justify-end gap-2.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/25 rounded-xl shrink-0">
            <div>
              <p className="text-[9px] font-mono text-gray-400 uppercase tracking-wider">Codice Invito</p>
              <p className="text-xs sm:text-sm font-mono text-white font-black tracking-[0.2em]">{inviteCode}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={copyInviteCode}
                className="p-2 bg-white/5 hover:bg-quantum-primary hover:text-black rounded-lg transition-all text-quantum-primary cursor-pointer"
                title={t('chat_copy_code')}
              >
                {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
              <button
                onClick={rotateInviteCode}
                disabled={isRotatingCode}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all text-gray-300 cursor-pointer disabled:opacity-40"
                title="Rigenera codice invito"
              >
                <RefreshCcw className={`w-4 h-4 ${isRotatingCode ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        )}
      </div>

      {roomError && (
        <div className="shrink-0 mx-3 sm:mx-4 mt-2.5 p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-xs font-mono text-red-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{roomError}</span>
        </div>
      )}

      {/* Messages (internal scroll only; never triggers outer page scrollbar) */}
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 space-y-4 scrollbar-hide relative z-10">
        {messages.map((msg) => {
          const isMe = msg.senderId === myPeerId;
          const isSystem = msg.senderId === 'system';
          const displaySender = isSystem ? t('chat_system') : isMe ? `${msg.senderName} (${t('chat_you')})` : msg.senderName;

          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] sm:max-w-[72%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-2 mb-1 px-1">
                  <span className="text-[10px] font-mono text-gray-400 uppercase font-bold tracking-wider">
                    {displaySender}
                  </span>
                  {isSystem ? (
                    <Bot className="w-3.5 h-3.5 text-quantum-secondary/60" />
                  ) : (
                    <User className="w-3.5 h-3.5 text-quantum-primary/50" />
                  )}
                </div>

                <div
                  className={`p-3.5 sm:p-4 rounded-2xl relative shadow-xl w-full ${
                    isMe
                      ? 'bg-gradient-to-br from-quantum-primary/20 to-quantum-primary/5 border border-quantum-primary/30 text-white rounded-tr-none'
                      : isSystem
                      ? 'bg-white/[0.02] border border-white/10 text-gray-300 font-mono text-xs rounded-tl-none'
                      : 'bg-white/[0.05] border border-white/15 text-gray-100 rounded-tl-none backdrop-blur-md'
                  }`}
                >
                  {msg.isEncrypted && msg.kemCipherPreview && (
                    <div className="mb-2.5 p-2 bg-black/60 border border-white/10 rounded-xl flex items-center gap-2.5">
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] font-mono text-quantum-primary uppercase tracking-wider font-bold block">
                          ML-KEM-768 CIPHERTEXT HEADER
                        </span>
                        <span className="text-[10px] font-mono text-quantum-primary/60 break-all">
                          0x{msg.kemCipherPreview}...
                        </span>
                      </div>
                      <Cpu className="w-4 h-4 text-quantum-primary shrink-0" />
                    </div>
                  )}

                  <p className={`text-sm tracking-wide leading-relaxed ${msg.decryptError ? 'text-amber-300 italic text-xs font-mono' : ''}`}>
                    {msg.content}
                  </p>

                  {msg.isEncrypted && !msg.decryptError && (
                    <div className="mt-2.5 pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span className="text-[9px] font-mono text-emerald-400 uppercase font-bold tracking-wider">
                          Decifrato E2EE in locale (FIPS 203)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {msg.signatureVerified === true && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-[9px] font-mono font-bold text-emerald-300 flex items-center gap-1">
                            <ShieldCheck className="w-2.5 h-2.5" />
                            ML-DSA-65 OK
                          </span>
                        )}
                        {msg.signatureVerified === false && (
                          <span className="px-1.5 py-0.5 rounded bg-red-500/20 border border-red-400/45 text-[9px] font-mono font-bold text-red-300 flex items-center gap-1">
                            <AlertTriangle className="w-2.5 h-2.5" />
                            Firma ML-DSA-65 non valida
                          </span>
                        )}
                        <Lock className="w-3 h-3 text-quantum-primary/60" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Input */}
      <div className="shrink-0 p-3 sm:p-4 bg-gradient-to-t from-black to-transparent border-t border-white/10 relative z-20">
        <div className="relative flex items-center max-w-5xl mx-auto">
          <div className="absolute left-3.5 sm:left-4">
            <Terminal className="w-4 h-4 sm:w-5 h-5 text-gray-500" />
          </div>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={t('chat_secure_command')}
            className="w-full bg-white/[0.03] border border-white/10 rounded-xl py-3 pl-10 sm:pl-12 pr-16 text-xs sm:text-sm text-white placeholder:text-gray-600 focus:ring-2 focus:ring-quantum-primary/40 shadow-inner outline-none transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || !roomId || isSending}
            className="absolute right-1.5 p-2.5 bg-quantum-primary text-black rounded-lg hover:bg-cyan-300 transition-all disabled:opacity-30 shadow-[0_0_20px_rgba(0,242,255,0.25)] cursor-pointer"
          >
            {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-[10px] font-mono text-gray-500 uppercase font-bold tracking-wider">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Zero Plaintext Server Relay</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-quantum-primary" />
            <span>AES-GCM-256 (WebCrypto)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-quantum-primary" />
            <span>Protocollo Ibrido PQC · ML-KEM-768 + Firma ML-DSA-65</span>
          </div>
        </div>
      </div>

      {/* Out-of-Band Safety Verification Modal (contained inside chat card, zero outer scroll) */}
      {showSafetyModal && (
        <div className="absolute inset-0 z-30 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-full overflow-y-auto bg-zinc-950 border border-quantum-primary/35 rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-quantum-primary/10 border border-quantum-primary/30 text-quantum-primary">
                  <Fingerprint className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-display font-black text-white uppercase tracking-wide">
                    Verifica Codice di Sicurezza
                  </h4>
                  <p className="text-[11px] text-gray-400 font-sans mt-0.5">
                    Confronta le emoji o il codice numerico a voce o su un altro canale con gli altri partecipanti.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSafetyModal(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white cursor-pointer"
                aria-label="Chiudi verifica sicurezza"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {safetyCode && (
              <div className="p-4 rounded-xl bg-black/70 border border-emerald-500/30 space-y-3 text-center">
                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-300 font-bold block">
                  Impronta Crittografica della Stanza (ML-KEM-768 + ML-DSA-65)
                </span>
                <div className="flex items-center justify-center gap-2.5 text-2xl sm:text-3xl py-1 select-all">
                  {safetyCode.emojiSequence.map((emoji, idx) => (
                    <span key={`${emoji}-${idx}`} className="p-1.5 rounded-lg bg-white/5 border border-white/10">
                      {emoji}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-base sm:text-lg font-mono font-black tracking-[0.22em] text-white tabular-nums">
                    {safetyCode.numericCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(`${safetyCode.emojiSequence.join(' ')} | ${safetyCode.numericCode}`);
                      setCopiedSafetyCode(true);
                      setTimeout(() => setCopiedSafetyCode(false), 2000);
                    }}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-quantum-primary cursor-pointer"
                    title="Copia codice di sicurezza"
                  >
                    {copiedSafetyCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-[10px] font-mono text-gray-500">
                  SHA-512 ID: {safetyCode.hexFingerprint}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                Identità dei partecipanti ({peers.length})
              </p>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {safetyCode?.peerFingerprints.map((fp) => {
                  const isSelf = fp.peerId === myPeerId;
                  const isVerified = Boolean(verifiedPeerIds[fp.peerId]);
                  return (
                    <div
                      key={fp.peerId}
                      className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono font-bold text-white">
                            {isSelf ? `${fp.name} (Tu)` : fp.name}
                          </span>
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                            {fp.hasSigningKey ? 'ML-KEM-768 + ML-DSA-65' : 'ML-KEM-768'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-mono text-gray-300">
                          <span>{fp.emojiCode.join(' ')}</span>
                          <span className="text-gray-500">•</span>
                          <span className="tabular-nums text-[11px]">{fp.numericCode}</span>
                        </div>
                      </div>
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() =>
                            setVerifiedPeerIds((prev) => ({ ...prev, [fp.peerId]: !prev[fp.peerId] }))
                          }
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                            isVerified
                              ? 'bg-emerald-500 text-black'
                              : 'bg-white/10 hover:bg-white/20 text-white border border-white/15'
                          }`}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{isVerified ? 'Verificato' : 'Segna verificato'}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

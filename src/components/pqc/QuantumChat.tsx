import React, { useState, useRef, useEffect, useCallback } from 'react';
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
  KeyRound,
  Eye,
  EyeOff,
} from 'lucide-react';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';
import { useTranslation } from '../../lib/TranslationContext';
import {
  generateClientMlKemKeyPair,
  encryptE2EERoomMessage,
  decryptE2EERoomMessage,
  ChatPeerPublic,
  EncryptedWireMessage,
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
import {
  deriveChatRoomPassphraseKey,
  evaluatePasswordStrength,
} from '../../lib/pqc/passwordKdf';
import { getPqcKdfPack } from '../../lib/pqc/pqcKdfTranslations';

interface UiChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  systemKind?: 'created' | 'authorized';
  roomCode?: string;
  kemCipherPreview?: string;
  isEncrypted?: boolean;
  decryptError?: string;
  timestamp?: string;
}

export default function QuantumChat({ onBack }: { onBack?: (forceHome?: boolean) => void }) {
  const { t, language } = useTranslation();
  const kdfUi = getPqcKdfPack(language);

  const [view, setView] = useState<'lobby' | 'chat'>('lobby');
  const [displayName, setDisplayName] = useState('');
  const [roomPassphrase, setRoomPassphrase] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [isHybridPassphraseActive, setIsHybridPassphraseActive] = useState(false);
  const [inRoomPassphraseInput, setInRoomPassphraseInput] = useState('');
  const [showInRoomKeyBar, setShowInRoomKeyBar] = useState(false);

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
  const [lobbyError, setLobbyError] = useState<string | null>(null);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [cloudRelayReady, setCloudRelayReady] = useState(() => isFirestoreChatAvailable());
  const [transportMode, setTransportMode] = useState<'socket' | 'firestore'>('socket');

  const socketRef = useRef<Socket | null>(null);
  const firestoreUnsubRef = useRef<(() => void) | null>(null);
  const transportModeRef = useRef<'socket' | 'firestore'>('socket');
  const mySecretKeyRef = useRef<Uint8Array | null>(null);
  const roomPassphraseKeyRef = useRef<Uint8Array | null>(null);
  const myPeerIdRef = useRef<string | null>(null);
  const roomIdRef = useRef<string | null>(null);
  const peerTokenRef = useRef<string | null>(null);
  const seenMessageIdsRef = useRef<Set<string>>(new Set());
  const wireMessagesRef = useRef<Map<string, EncryptedWireMessage>>(new Map());
  const scrollRef = useRef<HTMLDivElement>(null);

  const pwStrength = evaluatePasswordStrength(roomPassphrase);
  const strengthColor =
    pwStrength === 'very_strong'
      ? 'text-emerald-400'
      : pwStrength === 'strong'
      ? 'text-cyan-400'
      : pwStrength === 'medium'
      ? 'text-amber-300'
      : 'text-red-400';

  const strengthLabelText =
    pwStrength === 'very_strong'
      ? kdfUi.strengthVeryStrong
      : pwStrength === 'strong'
      ? kdfUi.strengthStrong
      : pwStrength === 'medium'
      ? kdfUi.strengthMedium
      : kdfUi.strengthWeak;

  useEffect(() => {
    transportModeRef.current = transportMode;
  }, [transportMode]);

  useEffect(() => {
    myPeerIdRef.current = myPeerId;
    roomIdRef.current = roomId;
    peerTokenRef.current = myPeerToken;
  }, [myPeerId, roomId, myPeerToken]);

  const scrubLocalSessionKeys = useCallback(() => {
    if (mySecretKeyRef.current) {
      zeroizeBuffer(mySecretKeyRef.current);
      mySecretKeyRef.current = null;
    }
    if (roomPassphraseKeyRef.current) {
      zeroizeBuffer(roomPassphraseKeyRef.current);
      roomPassphraseKeyRef.current = null;
    }
    setIsHybridPassphraseActive(false);
    seenMessageIdsRef.current.clear();
    wireMessagesRef.current.clear();
  }, []);

  const decryptIncomingWireMessage = useCallback(
    async (wireMsg: EncryptedWireMessage): Promise<UiChatMessage> => {
      const activePeerId = myPeerIdRef.current;
      const skBytes = mySecretKeyRef.current;
      if (!activePeerId || !skBytes) {
        return {
          id: wireMsg.id,
          senderId: wireMsg.senderPeerId,
          senderName: wireMsg.senderName,
          content: '[Chiave privata locale non disponibile]',
          isEncrypted: true,
          decryptError: 'Chiave privata assente',
          timestamp: wireMsg.timestamp,
        };
      }

      try {
        const { plaintext, kemCiphertextHexPreview } = await decryptE2EERoomMessage({
          wireMessage: wireMsg,
          myPeerId: activePeerId,
          mySecretKeyBytes: skBytes,
          roomPassphraseKeyBytes: roomPassphraseKeyRef.current,
        });
        return {
          id: wireMsg.id,
          senderId: wireMsg.senderPeerId,
          senderName: wireMsg.senderName,
          content: plaintext,
          kemCipherPreview: kemCiphertextHexPreview,
          isEncrypted: true,
          timestamp: wireMsg.timestamp,
        };
      } catch (err: any) {
        const hasEnvelope = Boolean(wireMsg.envelopes?.[activePeerId]);
        return {
          id: wireMsg.id,
          senderId: wireMsg.senderPeerId,
          senderName: wireMsg.senderName,
          content: hasEnvelope
            ? `[${kdfUi.chatPassphraseMissingErr}]`
            : '[Messaggio cifrato prima del tuo ingresso: Forward Secrecy attiva, chiave non incapsulata per questo dispositivo]',
          isEncrypted: true,
          decryptError: err?.message || 'Decapsulamento ML-KEM fallito',
          timestamp: wireMsg.timestamp,
        };
      }
    },
    [kdfUi.chatPassphraseMissingErr]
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
      wireMessagesRef.current.set(wireMsg.id, wireMsg);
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
          wireMessagesRef.current.set(wireMsg.id, wireMsg);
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

  const activatePassphraseForRoom = async (targetRoomId: string, pass: string) => {
    if (roomPassphraseKeyRef.current) {
      zeroizeBuffer(roomPassphraseKeyRef.current);
      roomPassphraseKeyRef.current = null;
    }
    const cleanPass = pass.trim();
    if (!cleanPass) {
      setIsHybridPassphraseActive(false);
      return;
    }
    roomPassphraseKeyRef.current = await deriveChatRoomPassphraseKey({
      roomId: targetRoomId,
      passphrase: cleanPass,
    });
    setIsHybridPassphraseActive(true);
  };

  const reDecryptCachedHistory = async () => {
    if (wireMessagesRef.current.size === 0) return;
    const updated: UiChatMessage[] = [];
    for (const msg of messages) {
      const wire = wireMessagesRef.current.get(msg.id);
      if (wire) {
        updated.push(await decryptIncomingWireMessage(wire));
      } else {
        updated.push(msg);
      }
    }
    setMessages(updated);
  };

  const handleApplyInRoomPassphrase = async () => {
    if (!roomId) return;
    await activatePassphraseForRoom(roomId, inRoomPassphraseInput);
    await reDecryptCachedHistory();
    setInRoomPassphraseInput('');
    setShowInRoomKeyBar(false);
  };

  const handleClearInRoomPassphrase = async () => {
    if (!roomId) return;
    await activatePassphraseForRoom(roomId, '');
    await reDecryptCachedHistory();
    setShowInRoomKeyBar(false);
  };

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
      // Generate real FIPS 203 ML-KEM-768 keypair purely in browser RAM (mixed with passphrase KDF if provided)
      const kp = await generateClientMlKemKeyPair(roomPassphrase.trim() || undefined);
      mySecretKeyRef.current = kp.secretKeyBytes;

      let useFirestoreFallback = false;
      let serverData: any = null;
      try {
        const response = await axios.post(
          '/api/pqc/chat/create-room',
          {
            publicKey: kp.publicKeyHex,
            displayName: displayName.trim() || undefined,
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

        await activatePassphraseForRoom(newRoomId, roomPassphrase);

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
            content: `Sessione E2EE creata (ID #${newRoomId}). Codice invito: ${newInviteCode}.${
              roomPassphrase.trim() ? ' Doppia protezione Ibrida ML-KEM-768 + Password PBKDF2-SHA512 attiva.' : ''
            }`,
            isEncrypted: false,
          },
        ]);
        return;
      }

      const fsRoom = await createFirestorePqcRoom({
        publicKeyHex: kp.publicKeyHex,
        displayName: displayName.trim() || undefined,
      });

      await activatePassphraseForRoom(fsRoom.roomId, roomPassphrase);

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
          content: `Sessione E2EE Cloud Firestore creata (ID #${fsRoom.roomId}). Codice invito: ${fsRoom.inviteCode}.${
            roomPassphrase.trim() ? ' Doppia protezione Ibrida ML-KEM-768 + Password PBKDF2-SHA512 attiva.' : ''
          }`,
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
      const kp = await generateClientMlKemKeyPair(roomPassphrase.trim() || undefined);
      mySecretKeyRef.current = kp.secretKeyBytes;

      let useFirestoreFallback = false;
      let serverData: any = null;
      try {
        const response = await axios.post(
          '/api/pqc/chat/validate-code',
          {
            code: cleanCode,
            publicKey: kp.publicKeyHex,
            displayName: displayName.trim() || undefined,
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

        await activatePassphraseForRoom(joinedRoomId, roomPassphrase);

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
            wireMessagesRef.current.set(wireMsg.id, wireMsg);
            historyUi.push(await decryptIncomingWireMessage(wireMsg));
          }
        }

        setMessages(historyUi);
        return;
      }

      const fsJoined = await joinFirestorePqcRoom({
        inviteCode: cleanCode,
        publicKeyHex: kp.publicKeyHex,
        displayName: displayName.trim() || undefined,
      });

      await activatePassphraseForRoom(fsJoined.roomId, roomPassphrase);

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
        wireMessagesRef.current.set(wireMsg.id, wireMsg);
        historyUi.push(await decryptIncomingWireMessage(wireMsg));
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
    setView('lobby');
    setRoomId(null);
    setInviteCode(null);
    setMyPeerId(null);
    setMyPeerToken(null);
    setPeers([]);
    setMessages([]);
    setRoomError(null);
    setShowInRoomKeyBar(false);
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
        roomPassphraseKeyBytes: roomPassphraseKeyRef.current,
      });

      if (transportMode === 'firestore') {
        const myPeer = targetPeers.find((p) => p.peerId === myPeerId);
        await sendFirestoreEncryptedMessage({
          roomId,
          messageId,
          senderPeerId: myPeerId,
          senderName: myPeer?.name || displayName.trim() || `Nodo_${myPeerId.slice(0, 4).toUpperCase()}`,
          iv,
          ciphertext,
          envelopes,
        });
      } else {
        socketRef.current?.emit('send-message', {
          roomId,
          id: messageId,
          iv,
          ciphertext,
          envelopes,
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
    return (
      <div className="flex-1 min-h-0 w-full max-w-5xl mx-auto flex flex-col justify-center overflow-y-auto scrollbar-hide px-1 py-2">
        <div className="w-full space-y-4">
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
                  E2EE Reale · NIST FIPS 203 ML-KEM-768 · PBKDF2-SHA512 · AES-256-GCM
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

          {lobbyError && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2.5 text-xs font-mono text-red-200">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{lobbyError}</span>
            </div>
          )}

          {/* Balanced 2-Column Lobby Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
            {/* Left Column: Session Identity & Passphrase */}
            <div className="min-w-0 bg-black/50 border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 overflow-hidden">
              <div className="space-y-4 min-w-0">
                <div className="min-w-0">
                  <label className="text-[11px] font-mono text-gray-300 uppercase tracking-wider font-bold block mb-1.5">
                    Nome Nodo / Alias Sessione (opzionale)
                  </label>
                  <input
                    type="text"
                    maxLength={32}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Es. Alice_Lab"
                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:ring-2 focus:ring-quantum-primary/50 outline-none"
                  />
                </div>

                <div className="pt-3 border-t border-white/10 space-y-2 min-w-0">
                  <div className="space-y-1 min-w-0">
                    <label className="text-[11px] font-mono text-emerald-300 uppercase tracking-wider font-bold flex items-start gap-1.5 leading-snug">
                      <KeyRound className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span className="break-words">{kdfUi.chatPassphraseLabel}</span>
                    </label>
                    <p className="text-[10px] font-mono text-emerald-400/80 break-words">
                      {kdfUi.kdfBadge}
                    </p>
                  </div>

                  <div className="relative flex items-center">
                    <input
                      type={showPassphrase ? 'text' : 'password'}
                      value={roomPassphrase}
                      onChange={(e) => setRoomPassphrase(e.target.value)}
                      placeholder={kdfUi.chatPassphrasePlaceholder}
                      className="w-full bg-black/60 border border-white/15 rounded-xl pl-3.5 pr-24 py-2.5 text-xs text-white font-mono placeholder:text-gray-600 focus:ring-2 focus:ring-emerald-400/40 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassphrase((v) => !v)}
                      className="absolute right-3 text-[10px] font-mono text-gray-400 hover:text-white flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      {showPassphrase ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{showPassphrase ? kdfUi.hidePassword : kdfUi.showPassword}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-0.5 min-w-0">
                    <p className="text-[11px] text-gray-400 leading-snug flex-1 min-w-[200px]">
                      {kdfUi.chatPassphraseHint}
                    </p>
                    {roomPassphrase && (
                      <span className={`text-[10px] font-mono font-bold shrink-0 ${strengthColor}`}>
                        {kdfUi.strengthLabel}: {strengthLabelText}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-mono text-gray-500">
                <span>Zero Plaintext Relay</span>
                <span aria-hidden="true">·</span>
                <span>Chiave in RAM volatile</span>
              </div>
            </div>

            {/* Right Column: Create Room & Join Room Actions */}
            <div className="min-w-0 flex flex-col gap-4">
              <button
                type="button"
                onClick={createRoom}
                disabled={isCreating}
                className="bg-black/60 border border-quantum-primary/25 hover:border-quantum-primary/60 rounded-2xl transition-all group p-5 flex items-center justify-between gap-4 relative overflow-hidden cursor-pointer disabled:opacity-50 text-left"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-quantum-primary/10 flex items-center justify-center border border-quantum-primary/25 group-hover:scale-105 transition-transform shrink-0">
                    {isCreating ? (
                      <Loader2 className="w-6 h-6 text-quantum-primary animate-spin" />
                    ) : (
                      <Plus className="w-6 h-6 text-quantum-primary" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-white font-display font-bold uppercase tracking-wider text-sm">
                      {t('chat_new_session')}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1 leading-snug">
                      Genera coppia ML-KEM-768 locale e ottieni un codice stanza reale
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-quantum-primary group-hover:translate-x-1 transition-all shrink-0" />
              </button>

              <div className="flex-1 min-w-0 bg-black/60 border border-white/10 rounded-2xl p-5 flex flex-col justify-between gap-4 overflow-hidden">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 shrink-0">
                    <KeyIcon className="w-6 h-6 text-gray-400" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-white font-display font-bold uppercase tracking-wider text-sm">
                      {t('chat_quick_access')}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1 leading-snug">
                      Inserisci il codice stanza generato da un altro dispositivo o scheda
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 min-w-0">
                  <input
                    type="text"
                    placeholder={t('chat_code_placeholder')}
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && joinWithCode()}
                    className="min-w-0 flex-1 bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-white uppercase tracking-[0.2em] font-mono focus:ring-2 focus:ring-quantum-primary/50 outline-none transition-all placeholder:text-gray-600 placeholder:tracking-normal"
                  />
                  <button
                    type="button"
                    onClick={joinWithCode}
                    disabled={!joinCode.trim() || isJoining}
                    className="px-6 py-3 bg-quantum-primary text-black text-xs font-black uppercase rounded-xl hover:bg-quantum-secondary hover:text-white transition-all disabled:opacity-30 flex items-center justify-center shadow-[0_0_20px_rgba(0,242,255,0.2)] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isJoining ? <Loader2 className="w-4 h-4 animate-spin" /> : t('chat_enter_btn')}
                  </button>
                </div>
              </div>
            </div>
          </div>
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
                <button
                  type="button"
                  onClick={() => setShowInRoomKeyBar((v) => !v)}
                  className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                    isHybridPassphraseActive
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                      : 'bg-white/5 text-gray-400 border-white/15 hover:text-white'
                  }`}
                >
                  <KeyRound className="w-3 h-3" />
                  <span>{isHybridPassphraseActive ? kdfUi.chatRoomHybridBadge : kdfUi.chatRoomStdBadge}</span>
                </button>
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-[10px] font-mono min-w-0">
                <span className="inline-flex items-center gap-1 text-emerald-400 uppercase font-bold whitespace-nowrap shrink-0">
                  <Users className="w-3 h-3" />
                  {peers.length} {peers.length === 1 ? 'Nodo attivo' : 'Nodi attivi'}
                </span>
                <span className="text-gray-500 truncate">
                  ({peers.map((p) => (p.peerId === myPeerId ? `${p.name} (Tu)` : p.name)).join(', ')})
                </span>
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

      {/* Collapsible In-Room Hybrid Passphrase Configurator */}
      {showInRoomKeyBar && (
        <div className="shrink-0 mx-3 sm:mx-4 mt-2.5 p-3 bg-emerald-950/30 border border-emerald-500/35 rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2 z-20">
          <input
            type="password"
            value={inRoomPassphraseInput}
            onChange={(e) => setInRoomPassphraseInput(e.target.value)}
            placeholder={kdfUi.chatPassphrasePlaceholder}
            className="flex-1 bg-black/60 border border-white/15 rounded-lg px-3 py-2 text-xs font-mono text-white placeholder:text-gray-500 outline-none"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!inRoomPassphraseInput.trim()}
              onClick={handleApplyInRoomPassphrase}
              className="px-3 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black text-[10px] font-black uppercase rounded-lg cursor-pointer whitespace-nowrap"
            >
              {kdfUi.chatPassphraseSetBtn}
            </button>
            {isHybridPassphraseActive && (
              <button
                type="button"
                onClick={handleClearInRoomPassphrase}
                className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 text-[10px] font-bold uppercase rounded-lg cursor-pointer whitespace-nowrap"
              >
                {kdfUi.chatPassphraseClearBtn}
              </button>
            )}
          </div>
        </div>
      )}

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
                          ML-KEM-768 {isHybridPassphraseActive ? '+ PBKDF2-SHA512 ' : ''}CIPHERTEXT HEADER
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
                    <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span className="text-[9px] font-mono text-emerald-400 uppercase font-bold tracking-wider">
                          Decifrato E2EE in locale ({isHybridPassphraseActive ? 'FIPS 203 + KDF' : 'FIPS 203'})
                        </span>
                      </div>
                      <Lock className="w-3 h-3 text-quantum-primary/60" />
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
            <span>ML-KEM-768 {isHybridPassphraseActive ? '+ PBKDF2-SHA512 ' : ''}Per-Peer Envelopes</span>
          </div>
        </div>
      </div>
    </div>
  );
}

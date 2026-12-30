export const MILP_LP_TEMPLATE_TEXT = `maximize sum(x)
subject to
  sum(x) <= 50
  x_i in {0,1}
variables: 100`;

export const MILP_LP_TEMPLATE_FILENAME = 'milp_lp_template.txt';
export type ReadyStatus = {
  status: 'ok';
  checks: {
    process: 'ok';
    database: 'ok';
  };
};

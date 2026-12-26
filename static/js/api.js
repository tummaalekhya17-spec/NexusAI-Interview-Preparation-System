/* REST client; authentication and user-owned persistence are handled by Python. */
const API = {
  async call(path, body) {
    const options = body === undefined ? {} : {
      method:'POST',headers:{'Content-Type':'application/json','X-Nexus-Request':'1'},
      body:JSON.stringify(body)
    };
    const r = await fetch('/api/'+path,options);
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || 'Request failed');
    return data;
  }
};
// In-memory view of the authenticated user's database records, not browser storage.
const DB = {
  sessions: [],
  userSessions(uid) { return APP.session?.id === uid ? this.sessions : []; },
  async saveSession(uid, report) {
    if (APP.session?.id !== uid) throw new Error('Sign in again.');
    const data = await API.call('interviews',{report});
    this.sessions.unshift(data.report);
    return data.report;
  }
};
function adoptAccount(data) {
  resetPosting();
  APP.session = data.user;
  DB.sessions = data.reports || [];
  APP.resume = data.user?.resumeCache || null;
  APP.lastResult = null;
  APP.iv.jobId=null;APP.iv.retryPool=[];
}

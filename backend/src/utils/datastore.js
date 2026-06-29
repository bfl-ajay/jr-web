// Simple in-memory data store for development
// In production, replace with proper database like PostgreSQL

const store = {
  users: [],
  reports: [],
  datasources: [],
  schedules: [],
  executionHistory: [],
};

let idCounters = {
  users: 1,
  reports: 1,
  datasources: 1,
  schedules: 1,
  executionHistory: 1,
};

class DataStore {
  run(sql, params = []) {
    // Simple SQL parser for basic operations
    const upperSql = sql.toUpperCase();
    
    if (upperSql.includes('INSERT INTO')) {
      return this._handleInsert(sql, params);
    } else if (upperSql.includes('UPDATE')) {
      return this._handleUpdate(sql, params);
    } else if (upperSql.includes('DELETE')) {
      return this._handleDelete(sql, params);
    }
    
    return { lastID: 0 };
  }

  get(sql, params = []) {
    const results = this.all(sql, params);
    return results.length > 0 ? results[0] : null;
  }

  all(sql, params = []) {
    const upperSql = sql.toUpperCase();
    
    if (upperSql.includes('FROM USERS WHERE')) {
      return this._filterRecords(store.users, sql, params);
    } else if (upperSql.includes('FROM REPORTS WHERE')) {
      return this._filterRecords(store.reports, sql, params);
    } else if (upperSql.includes('FROM DATASOURCES WHERE')) {
      return this._filterRecords(store.datasources, sql, params);
    } else if (upperSql.includes('FROM SCHEDULES')) {
      return this._filterRecords(store.schedules, sql, params);
    }
    
    return [];
  }

  exec(sql) {
    // For CREATE TABLE, just acknowledge
    return;
  }

  _handleInsert(sql, params) {
    if (sql.includes('INTO users')) {
      const user = {
        id: idCounters.users++,
        username: params[0],
        email: params[1],
        password: params[2],
        role: params[3],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      store.users.push(user);
      return { lastID: user.id };
    } else if (sql.includes('INTO reports')) {
      const report = {
        id: idCounters.reports++,
        name: params[0],
        description: params[1],
        jrxml: params[2],
        userId: params[3],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      store.reports.push(report);
      return { lastID: report.id };
    } else if (sql.includes('INTO datasources')) {
      const ds = {
        id: idCounters.datasources++,
        name: params[0],
        type: params[1],
        config: params[2],
        userId: params[3],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      store.datasources.push(ds);
      return { lastID: ds.id };
    } else if (sql.includes('INTO schedules')) {
      const schedule = {
        id: idCounters.schedules++,
        reportId: params[0],
        cronExpression: params[1],
        exportFormat: params[2],
        recipientEmails: params[3],
        enabled: 1,
        userId: params[4],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      store.schedules.push(schedule);
      return { lastID: schedule.id };
    }
    return { lastID: 0 };
  }

  _handleUpdate(sql, params) {
    if (sql.includes('users')) {
      const user = store.users.find(u => u.id === params[params.length - 1]);
      if (user) {
        user.updatedAt = new Date().toISOString();
      }
    } else if (sql.includes('reports')) {
      const report = store.reports.find(r => r.id === parseInt(params[params.length - 2]));
      if (report) {
        report.name = params[0];
        report.description = params[1];
        report.jrxml = params[2];
        report.updatedAt = new Date().toISOString();
      }
    } else if (sql.includes('datasources')) {
      const ds = store.datasources.find(d => d.id === parseInt(params[params.length - 2]));
      if (ds) {
        ds.name = params[0];
        ds.type = params[1];
        ds.config = params[2];
        ds.updatedAt = new Date().toISOString();
      }
    } else if (sql.includes('schedules')) {
      const schedule = store.schedules.find(s => s.id === parseInt(params[params.length - 2]));
      if (schedule) {
        schedule.enabled = params[0];
        schedule.updatedAt = new Date().toISOString();
      }
    }
  }

  _handleDelete(sql, params) {
    if (sql.includes('FROM reports')) {
      const idx = store.reports.findIndex(r => r.id === parseInt(params[0]));
      if (idx > -1) store.reports.splice(idx, 1);
    } else if (sql.includes('FROM datasources')) {
      const idx = store.datasources.findIndex(d => d.id === parseInt(params[0]));
      if (idx > -1) store.datasources.splice(idx, 1);
    } else if (sql.includes('FROM schedules')) {
      const idx = store.schedules.findIndex(s => s.id === parseInt(params[0]));
      if (idx > -1) store.schedules.splice(idx, 1);
    }
  }

  _filterRecords(records, sql, params) {
    // Parse the WHERE clause to determine filtering logic
    if (!sql.toUpperCase().includes('WHERE')) {
      return records;
    }
    
    // Handle multiple types of WHERE clauses
    if (sql.includes('userId = ?')) {
      // Filter by userId (single parameter)
      const userId = parseInt(params[0]) || params[0];
      return records.filter(r => r.userId === userId);
    } else if (sql.includes('id = ? AND userId = ?')) {
      // Filter by id and userId (two parameters)
      const id = parseInt(params[0]);
      const userId = parseInt(params[1]) || params[1];
      return records.filter(r => r.id === id && r.userId === userId);
    } else if (sql.includes('username = ?')) {
      // Filter by username
      return records.filter(r => r.username === params[0]);
    } else if (sql.includes('id = ?')) {
      // Filter by id only
      const id = parseInt(params[0]);
      return records.filter(r => r.id === id);
    }
    
    return records;
  }
}

module.exports = new DataStore();

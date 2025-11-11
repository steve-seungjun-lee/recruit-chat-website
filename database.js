const Database = require('better-sqlite3');
const path = require('path');

// 데이터베이스 파일 경로
const dbPath = path.join(__dirname, 'applications.db');
const db = new Database(dbPath);

// 테이블 생성
function initDatabase() {
    const createTable = `
        CREATE TABLE IF NOT EXISTS applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT NOT NULL,
            position TEXT NOT NULL,
            experience TEXT NOT NULL,
            introduction TEXT NOT NULL,
            motivation TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `;

    db.exec(createTable);
    console.log('✅ 데이터베이스 초기화 완료');
}

// 지원서 저장
function saveApplication(data) {
    const insert = db.prepare(`
        INSERT INTO applications (name, email, phone, position, experience, introduction, motivation)
        VALUES (@name, @email, @phone, @position, @experience, @introduction, @motivation)
    `);

    const result = insert.run(data);
    return result.lastInsertRowid;
}

// 지원서 조회 (ID로)
function getApplicationById(id) {
    const select = db.prepare('SELECT * FROM applications WHERE id = ?');
    return select.get(id);
}

// 모든 지원서 조회
function getAllApplications() {
    const select = db.prepare('SELECT * FROM applications ORDER BY created_at DESC');
    return select.all();
}

// 지원서 삭제
function deleteApplication(id) {
    const deleteStmt = db.prepare('DELETE FROM applications WHERE id = ?');
    return deleteStmt.run(id);
}

// 데이터베이스 초기화 실행
initDatabase();

module.exports = {
    saveApplication,
    getApplicationById,
    getAllApplications,
    deleteApplication
};

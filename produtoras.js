// db.js
const Database = require('better-sqlite3');
const db = new Database('mldtech.sqlite');

// verificação de Foreign Keys 
db.pragma('foreign_keys = ON');

//  Tabelas
db.exec(`
  CREATE TABLE IF NOT EXISTS produtoras (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      cnpj TEXT UNIQUE NOT NULL CHECK(length(cnpj) = 14),
      website TEXT
  );

  CREATE TABLE IF NOT EXISTS jogos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      preco REAL NOT NULL,
      id_produtora INTEGER NOT NULL,
      FOREIGN KEY (id_produtora) REFERENCES produtoras(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      cpf TEXT UNIQUE NOT NULL CHECK(length(cpf) = 11),
      email TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS biblioteca (
      id_usuario INTEGER NOT NULL,
      id_jogo INTEGER NOT NULL,
      horas_jogadas INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (id_usuario, id_jogo),
      FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE,
      FOREIGN KEY (id_jogo) REFERENCES jogos(id) ON DELETE CASCADE
  );
`);

module.exports = db;

const seed = () => {
    const row = db.prepare('SELECT count(*) as count FROM produtoras').get();
    if (row.count === 0) {
        db.prepare("INSERT INTO produtoras (nome, cnpj, website) VALUES ('Nintendo', '12345678000101', 'nintendo.com'), ('Ubisoft', '12345678000102', 'ubisoft.com'), ('Rockstar', '12345678000103', 'rockstargames.com')").run();
        db.prepare("INSERT INTO jogos (titulo, preco, id_produtora) VALUES ('Zelda', 299.00, 1), ('Far Cry', 150.00, 2), ('GTA V', 80.00, 3)").run();
        db.prepare("INSERT INTO usuarios (nome, cpf, email) VALUES ('João Silva', '11122233344', 'joao@email.com'), ('Maria Luz', '55566677788', 'maria@email.com'), ('Dev Palmas', '99900011122', 'dev@mldtech.com')").run();
        db.prepare("INSERT INTO biblioteca (id_usuario, id_jogo, horas_jogadas) VALUES (1, 1, 50), (1, 3, 10), (2, 2, 5)").run();
        console.log("Banco populado com sucesso!");
    }
};
seed();

// --- ROTAS DAS  PRODUTORAS ---
app.post('/produtoras', (req, res) => {
    const { nome, cnpj, website } = req.body;
    if (!nome || !cnpj) return res.status(400).json({ error: "Nome e CNPJ obrigatórios" });
    try {
        const stmt = db.prepare('INSERT INTO produtoras (nome, cnpj, website) VALUES (?, ?, ?)');
        const info = stmt.run(nome, cnpj, website);
        res.status(201).json({ id: info.lastInsertRowid });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

app.get('/produtoras', (req, res) => {
    const rows = db.prepare('SELECT * FROM produtoras').all();
    res.json(rows);
});

// --- ROTAS DOS JOGOS ---
app.post('/jogos', (req, res) => {
    const { titulo, preco, id_produtora } = req.body;
    if (!titulo || !preco || !id_produtora) return res.status(400).json({ error: "Campos obrigatórios faltando" });
    const stmt = db.prepare('INSERT INTO jogos (titulo, preco, id_produtora) VALUES (?, ?, ?)');
    const info = stmt.run(titulo, preco, id_produtora);
    res.status(201).json({ id: info.lastInsertRowid });
});

app.get('/jogos/busca', (req, res) => {
    const { precoMax } = req.query;
    const rows = db.prepare('SELECT * FROM jogos WHERE preco < ?').all(precoMax || 999999);
    res.json(rows);
});

// --- ROTAS DOS USUÁRIOS ---
app.get('/usuarios/:cpf', (req, res) => {
    const user = db.prepare('SELECT * FROM usuarios WHERE cpf = ?').get(req.params.cpf);
    user ? res.json(user) : res.status(404).json({ error: "Não encontrado" });
});

app.delete('/usuarios/:id', (req, res) => {
    db.prepare('DELETE FROM usuarios WHERE id = ?').run(req.params.id);
    res.status(204).send();
});

// --- ROTAS DA  BIBLIOTECA ---
app.post('/biblioteca', (req, res) => {
    const { id_usuario, id_jogo, horas_jogadas } = req.body;
    const stmt = db.prepare('INSERT INTO biblioteca (id_usuario, id_jogo, horas_jogadas) VALUES (?, ?, ?)');
    stmt.run(id_usuario, id_jogo, horas_jogadas);
    res.status(201).json({ message: "Jogo adicionado à biblioteca" });
});

app.get('/biblioteca/mais-jogado/:id_usuario', (req, res) => {
    const row = db.prepare(`
        SELECT j.titulo, b.horas_jogadas 
        FROM biblioteca b 
        JOIN jogos j ON b.id_jogo = j.id 
        WHERE b.id_usuario = ? 
        ORDER BY b.horas_jogadas DESC LIMIT 1
    `).get(req.params.id_usuario);
    res.json(row || { message: "Nenhum jogo encontrado" });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Servidor MLDTech rodando em http://localhost:${PORT}`));



 












export const CREATE_TODOS_TABLE = `CREATE TABLE IF NOT EXISTS todos (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0
)`;

export const UPDATE_TODO = `UPDATE todos
  SET title = coalesce(?, title), completed = coalesce(?, completed)
  WHERE id = ?
  RETURNING id, title, completed`;

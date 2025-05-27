import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { todoService, TodoInput } from './todo-service'

const app = new Hono()

// CORSを有効化
app.use('/api/*', cors())

// ルートパス - TODOアプリのUI
app.get('/', (c) => {
  const todos = todoService.getAllTodos()
  const completedCount = todos.filter(todo => todo.completed).length
  const totalCount = todos.length
  
  return c.html(`
    <!DOCTYPE html>
    <html lang="ja">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>TODOアプリ</title>
      <style>
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          font-family: Arial, sans-serif;
        }
        
        body {
          background-color: #f5f5f5;
          padding: 2rem;
        }
        
        .container {
          max-width: 800px;
          margin: 0 auto;
          background-color: #fff;
          border-radius: 8px;
          padding: 2rem;
          box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }
        
        h1 {
          color: #333;
          margin-bottom: 1.5rem;
          text-align: center;
        }
        
        .todo-form {
          display: flex;
          margin-bottom: 2rem;
        }
        
        .todo-input {
          flex-grow: 1;
          padding: 0.75rem;
          border: 1px solid #ddd;
          border-radius: 4px 0 0 4px;
          font-size: 1rem;
        }
        
        .add-button {
          padding: 0.75rem 1.5rem;
          background-color: #4CAF50;
          color: white;
          border: none;
          border-radius: 0 4px 4px 0;
          cursor: pointer;
          font-size: 1rem;
        }
        
        .add-button:hover {
          background-color: #45a049;
        }
        
        .todo-list {
          list-style: none;
        }
        
        .todo-item {
          display: flex;
          align-items: center;
          padding: 1rem;
          border-bottom: 1px solid #eee;
        }
        
        .todo-item:last-child {
          border-bottom: none;
        }
        
        .todo-item.completed .todo-text {
          text-decoration: line-through;
          color: #999;
        }
        
        .todo-checkbox {
          margin-right: 1rem;
          transform: scale(1.5);
        }
        
        .todo-text {
          flex-grow: 1;
          font-size: 1.1rem;
        }
        
        .delete-button {
          background-color: #f44336;
          color: white;
          border: none;
          border-radius: 4px;
          padding: 0.5rem;
          cursor: pointer;
        }
        
        .delete-button:hover {
          background-color: #d32f2f;
        }
        
        .todo-count {
          margin-top: 1.5rem;
          text-align: center;
          color: #666;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>TODOアプリ</h1>
        
        <form id="todo-form" class="todo-form">
          <input
            type="text"
            id="todo-input"
            class="todo-input"
            placeholder="新しいタスクを入力..."
            required
          />
          <button type="submit" class="add-button">追加</button>
        </form>
        
        <ul id="todo-list" class="todo-list">
          <!-- JavaScriptで動的に生成 -->
        </ul>
        
        <p id="todo-count" class="todo-count">
          ${completedCount}/${totalCount} 件のタスク完了
        </p>
      </div>

      <script>
        document.addEventListener('DOMContentLoaded', () => {
          const todoForm = document.getElementById('todo-form');
          const todoInput = document.getElementById('todo-input');
          const todoList = document.getElementById('todo-list');
          const todoCount = document.getElementById('todo-count');
          
          // 初期データ
          const initialTodos = ${JSON.stringify(todos)};
          
          // TODOの取得
          const fetchTodos = async () => {
            try {
              const response = await fetch('/api/todos');
              const todos = await response.json();
              renderTodos(todos);
            } catch (error) {
              console.error('TODOの取得に失敗しました', error);
            }
          };
          
          // TODOの追加
          const addTodo = async (title) => {
            try {
              const response = await fetch('/api/todos', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({ title }),
              });
              
              if (response.ok) {
                todoInput.value = '';
                fetchTodos();
              }
            } catch (error) {
              console.error('TODOの追加に失敗しました', error);
            }
          };
          
          // TODOの更新
          const updateTodo = async (id, data) => {
            try {
              await fetch(\`/api/todos/\${id}\`, {
                method: 'PUT',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
              });
              fetchTodos();
            } catch (error) {
              console.error('TODOの更新に失敗しました', error);
            }
          };
          
          // TODOの削除
          const deleteTodo = async (id) => {
            try {
              await fetch(\`/api/todos/\${id}\`, {
                method: 'DELETE',
              });
              fetchTodos();
            } catch (error) {
              console.error('TODOの削除に失敗しました', error);
            }
          };
          
          // TODOの表示
          const renderTodos = (todos) => {
            todoList.innerHTML = '';
            
            if (todos.length === 0) {
              todoList.innerHTML = '<li class="todo-item">TODOがありません。新しいタスクを追加してください。</li>';
              todoCount.textContent = '0 件のタスク';
              return;
            }
            
            todos.forEach(todo => {
              const todoItem = document.createElement('li');
              todoItem.className = \`todo-item \${todo.completed ? 'completed' : ''}\`;
              
              const checkbox = document.createElement('input');
              checkbox.type = 'checkbox';
              checkbox.className = 'todo-checkbox';
              checkbox.checked = todo.completed;
              checkbox.addEventListener('change', () => {
                updateTodo(todo.id, { completed: checkbox.checked });
              });
              
              const todoText = document.createElement('span');
              todoText.className = 'todo-text';
              todoText.textContent = todo.title;
              
              const deleteButton = document.createElement('button');
              deleteButton.className = 'delete-button';
              deleteButton.textContent = '削除';
              deleteButton.addEventListener('click', () => {
                deleteTodo(todo.id);
              });
              
              todoItem.appendChild(checkbox);
              todoItem.appendChild(todoText);
              todoItem.appendChild(deleteButton);
              todoList.appendChild(todoItem);
            });
            
            const completedCount = todos.filter(todo => todo.completed).length;
            todoCount.textContent = \`\${completedCount}/\${todos.length} 件のタスク完了\`;
          };
          
          // フォーム送信イベント
          todoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = todoInput.value.trim();
            if (title) {
              addTodo(title);
            }
          });
          
          // 初期表示
          renderTodos(initialTodos);
        });
      </script>
    </body>
    </html>
  `)
})

// TODOのAPIエンドポイント - すべてのTODOを取得
app.get('/api/todos', (c) => {
  const allTodos = todoService.getAllTodos()
  return c.json(allTodos)
})

// TODOのAPIエンドポイント - 新しいTODOを作成
app.post('/api/todos', async (c) => {
  try {
    const body = await c.req.json() as TodoInput

    if (!body.title || body.title.trim() === '') {
      return c.json({ error: 'タイトルは必須です' }, 400)
    }

    const newTodo = todoService.createTodo(body)
    return c.json(newTodo, 201)
  } catch (e) {
    return c.json({ error: 'リクエストの形式が正しくありません' }, 400)
  }
})

// TODOのAPIエンドポイント - IDによるTODOの取得
app.get('/api/todos/:id', (c) => {
  const id = Number(c.req.param('id'))
  const todo = todoService.getTodoById(id)

  if (!todo) {
    return c.json({ error: '指定されたTODOが見つかりません' }, 404)
  }

  return c.json(todo)
})

// TODOのAPIエンドポイント - IDによるTODOの更新
app.put('/api/todos/:id', async (c) => {
  try {
    const id = Number(c.req.param('id'))
    const body = await c.req.json() as TodoInput
    const updatedTodo = todoService.updateTodo(id, body)

    if (!updatedTodo) {
      return c.json({ error: '指定されたTODOが見つかりません' }, 404)
    }

    return c.json(updatedTodo)
  } catch (e) {
    return c.json({ error: 'リクエストの形式が正しくありません' }, 400)
  }
})

// TODOのAPIエンドポイント - IDによるTODOの削除
app.delete('/api/todos/:id', (c) => {
  const id = Number(c.req.param('id'))
  const success = todoService.deleteTodo(id)

  if (!success) {
    return c.json({ error: '指定されたTODOが見つかりません' }, 404)
  }

  return c.json({ success: true })
})

export default app

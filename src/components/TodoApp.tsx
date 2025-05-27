import { Todo } from '../todo-service'

type TodoAppProps = {
  todos: Todo[]
}

export const TodoApp = ({ todos }: TodoAppProps) => {
  const initialTodos = JSON.stringify(todos)
  
  return (
    <>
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
        {/* JavaScriptで動的に生成 */}
      </ul>
      
      <p id="todo-count" class="todo-count">
        {todos.filter(todo => todo.completed).length}/{todos.length} 件のタスク完了
      </p>
      
      <script dangerouslySetInnerHTML={{ __html: `window.initialTodos = ${initialTodos};` }} />
    </>
  )
}
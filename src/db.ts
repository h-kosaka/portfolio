// インメモリでTODOデータを管理するためのストレージ
export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  created_at: string;
}

// インメモリデータストア
class TodoStore {
  private todos: Todo[] = [];
  private lastId: number = 0;

  // 全てのTODOを取得
  getAllTodos(): Todo[] {
    return [...this.todos].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  // IDによるTODOの取得
  getTodoById(id: number): Todo | null {
    return this.todos.find(todo => todo.id === id) || null;
  }

  // TODOの作成
  createTodo(title: string, completed: boolean = false): Todo {
    const newTodo: Todo = {
      id: ++this.lastId,
      title,
      completed,
      created_at: new Date().toISOString()
    };
    this.todos.push(newTodo);
    return newTodo;
  }

  // TODOの更新
  updateTodo(id: number, data: { title?: string; completed?: boolean }): Todo | null {
    const todoIndex = this.todos.findIndex(todo => todo.id === id);
    if (todoIndex === -1) return null;

    const updatedTodo = { ...this.todos[todoIndex] };
    
    if (data.title !== undefined) {
      updatedTodo.title = data.title;
    }
    
    if (data.completed !== undefined) {
      updatedTodo.completed = data.completed;
    }
    
    this.todos[todoIndex] = updatedTodo;
    return updatedTodo;
  }

  // TODOの削除
  deleteTodo(id: number): boolean {
    const initialLength = this.todos.length;
    this.todos = this.todos.filter(todo => todo.id !== id);
    return this.todos.length !== initialLength;
  }

  // サンプルデータの追加 (開発用)
  initSampleData() {
    if (this.todos.length === 0) {
      this.createTodo('買い物に行く');
      this.createTodo('プレゼンテーションの準備', true);
      this.createTodo('プロジェクト提案書を書く');
      console.log('サンプルデータが初期化されました');
    }
  }
}

// シングルトンインスタンスをエクスポート
export const todoStore = new TodoStore();

// 初期化
todoStore.initSampleData();
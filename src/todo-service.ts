import { todoStore, Todo } from './db';

// リクエストボディの型定義
export interface TodoInput {
  title: string;
  completed?: boolean;
}

// TODOアイテムのCRUD操作を行うサービス
export class TodoService {
  // 全てのTODOアイテムを取得
  getAllTodos(): Todo[] {
    return todoStore.getAllTodos();
  }

  // IDによるTODOアイテムの取得
  getTodoById(id: number): Todo | null {
    return todoStore.getTodoById(id);
  }

  // TODOアイテムの作成
  createTodo(data: TodoInput): Todo {
    return todoStore.createTodo(data.title, data.completed || false);
  }

  // TODOアイテムの更新
  updateTodo(id: number, data: TodoInput): Todo | null {
    return todoStore.updateTodo(id, data);
  }

  // TODOアイテムの削除
  deleteTodo(id: number): boolean {
    return todoStore.deleteTodo(id);
  }
}

// サービスのインスタンスをエクスポート
export const todoService = new TodoService();

// Todoインターフェースを再エクスポート
export { Todo };
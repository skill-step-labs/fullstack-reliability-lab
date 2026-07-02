export type Todo = {
  id: string;
  title: string;
  completed: boolean;
};

export async function applyOptimisticToggle(
  todos: Todo[],
  id: string,
  save: (next: Todo[]) => Promise<void>,
) {
  const previous = todos.map((todo) => ({ ...todo }));
  const next = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo,
  );

  try {
    await save(next);
    return { todos: next, rolledBack: false };
  } catch {
    return { todos: previous, rolledBack: true };
  }
}

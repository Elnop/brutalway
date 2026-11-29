The `todo` command calls the same functions:

```sh
todo add Buy milk           # Added 1 [ ] Buy milk
todo done 1                 # Completed 1 [x] Buy milk
todo list                   # 1 [x] Buy milk
todo list --file work.json  # No todos.
```

It keeps the todos in `todos.json` in the current folder, or in the file given by `--file`, and parses its arguments with `node:util`. On an error, it prints the reason and exits with 1.


---
'@brutalway/check-tree': patch
---

check-tree stops with a message when the folder it is given holds a src/ folder, such as the project root, instead of running the shared checks on paths that never match and reporting nothing.

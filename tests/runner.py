"""Run the published Python snippets in isolated LeetCode-style namespaces."""
import json
import subprocess
from collections import deque
from pathlib import Path
from typing import List, Optional

ROOT = Path(__file__).resolve().parents[1]
lessons = {q["id"]: q for q in json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    "import {lessons} from './scripts/data.mjs'; console.log(JSON.stringify(lessons))"
], cwd=ROOT))}


class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next


class Node:
    def __init__(self, x, next=None, random=None):
        self.val, self.next, self.random = x, next, random


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right


def make_list(seq):
    head = None
    for val in reversed(seq):
        head = ListNode(val, head)
    return head


def list_values(head):
    result, visited = [], set()
    while head:
        assert head not in visited, "unexpected cycle"
        visited.add(head)
        result.append(head.val)
        head = head.next
    return result


def make_tree(seq):
    if not seq or seq[0] is None:
        return None
    root = TreeNode(seq[0])
    queue = deque([root])
    it = iter(seq[1:])
    while queue:
        here = queue.popleft()
        for side in ('left', 'right'):
            val = next(it, None)
            if val is not None:
                child = TreeNode(val)
                setattr(here, side, child)
                queue.append(child)
    return root


def tree_values(root):
    result, queue, visited = [], deque([root]), set()
    while queue:
        here = queue.popleft()
        result.append(here.val if here else None)
        if here:
            assert here not in visited, "unexpected cycle"
            visited.add(here)
            queue.extend((here.left, here.right))
    while result and result[-1] is None:
        result.pop()
    return result


def load(id):
    ns = {obj.__name__: obj for obj in (ListNode, TreeNode, Node)}
    ns.update(List=List, Optional=Optional)
    exec(compile(lessons[id]['code'], 'problem-%s.py' % id, 'exec'), ns)
    return ns

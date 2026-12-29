"""Run the examples published in lessons/trees.mjs, plus small counterexamples."""

import json
import re
from itertools import combinations_with_replacement
from statistics import median

from runner import TreeNode, lessons, load, make_tree, tree_values


def example_args(q):
    text = q["input"]
    decode = json.JSONDecoder().raw_decode
    if q["id"] == 105:
        return [decode(part.split(" ", 1)[1])[0] for part in text.split("，")]
    if q["id"] == 207:
        return [int(text.split()[0]), decode(text[text.index("["):])[0]]
    return [decode(text[item.end():])[0] for item in re.finditer(r"=\s*", text)]


def verify_bst(root, nums):
    """Check the accepted invariant, independent of the middle element chosen."""
    order = []

    def height(node):
        if not node:
            return 0
        left = height(node.left)
        order.append(node.val)
        right = height(node.right)
        assert abs(left - right) <= 1
        return max(left, right) + 1

    height(root)
    assert order == nums


def nodes(root):
    if root:
        yield root
        yield from nodes(root.left)
        yield from nodes(root.right)


def example(q):
    pid = q["id"]
    namespace = load(pid)
    expected = json.JSONDecoder().raw_decode(q["output"])[0]
    if pid == 208:
        trie = namespace["Trie"]()
        results = []
        for item in q["input"].split("，"):
            op, word = item.split()
            if op == "插入":
                trie.insert(word)
            elif op in ("查词", "再查词"):
                results.append(trie.search(word))
            else:
                assert op == "查前缀"
                results.append(trie.startsWith(word))
        assert results == expected, (pid, results)
        return

    args = example_args(q)
    if q["group"] == "二叉树" and pid not in (105, 108):
        args[0] = make_tree(args[0])
    if pid == 236:
        lookup = {n.val: n for n in nodes(args[0])}
        args[1:] = [lookup[value] for value in args[1:]]
    if pid == 114:
        original = list(nodes(args[0]))
    if pid == 79:
        initial = [row.copy() for row in args[0]]

    solution = namespace["Solution"]()
    method, = [name for name in vars(type(solution)) if not name.startswith("_")]
    result = getattr(solution, method)(*args)
    if pid == 108:
        verify_bst(result, args[0])
        verify_bst(make_tree(expected), args[0])
        return
    if pid == 114:
        assert result is None
        result = tree_values(args[0])
        assert list(nodes(args[0])) == original
    if pid in (105, 226):
        result = tree_values(result)
    if pid == 236:
        assert result is lookup[expected]
        return
    if pid == 79:
        assert args[0] == initial
    if pid in (78, 39):
        result = [sorted(part) for part in result]
        expected = [sorted(part) for part in expected]
    if pid in (46, 78, 17, 39, 22, 131, 51):
        result, expected = sorted(result), sorted(expected)
    assert result == expected, (pid, result, expected)


def edge_cases():
    def solution(pid):
        return load(pid)["Solution"]()

    assert solution(94).inorderTraversal(None) == []
    assert solution(104).maxDepth(None) == 0
    assert solution(226).invertTree(None) is None
    assert not solution(101).isSymmetric(make_tree([1, 2, 2, None, 3, None, 3]))
    assert solution(543).diameterOfBinaryTree(TreeNode(7)) == 0
    assert solution(102).levelOrder(None) == []
    assert not solution(98).isValidBST(make_tree([2, 2, 3]))
    assert solution(230).kthSmallest(make_tree([2, 1, 3]), 1) == 1
    assert solution(199).rightSideView(None) == []
    assert solution(437).pathSum(make_tree([0, 0, 0]), 0) == 5
    root = make_tree([1, 2, 3])
    assert solution(236).lowestCommonAncestor(root, root, root.left) is root
    assert solution(124).maxPathSum(make_tree([-8, -2, -6])) == -2
    assert solution(200).numIslands([list("10"), list("01")]) == 2
    assert solution(994).orangesRotting([[2, 0, 1]]) == -1
    assert solution(994).orangesRotting([[2, 1, 1, 2]]) == 1
    assert solution(994).orangesRotting([[0]]) == 0
    assert not solution(207).canFinish(2, [[0, 1], [1, 0]])
    assert solution(17).letterCombinations("") == []
    assert solution(39).combinationSum([2, 4], 7) == []
    assert solution(22).generateParenthesis(1) == ["()"]
    assert not solution(79).exist([list("AB")], "ABA")
    assert solution(51).solveNQueens(3) == []
    assert solution(35).searchInsert([1, 2], 3) == 2
    assert not solution(74).searchMatrix([[1], [2]], 0)
    assert solution(34).searchRange([], 1) == [-1, -1]
    assert solution(34).searchRange([1, 1], 1) == [0, 1]

    search, find_min = solution(33).search, solution(153).findMin
    for pivot in range(7):
        nums = list(range(pivot, 7)) + list(range(pivot))
        assert find_min(nums) == 0
        for x in range(-1, 8):
            assert search(nums, x) == (nums.index(x) if x in nums else -1)

    # All ways to split two short sorted arrays, including duplicates and empty sides.
    find_median = solution(4).findMedianSortedArrays
    small = [xs for n in range(4) for xs in combinations_with_replacement([-1, 0, 1], n)]
    for a in small:
        for b in small:
            if a or b:
                assert find_median(a, b) == median(a + b), (a, b)


if __name__ == "__main__":
    examples = [q for q in lessons.values() if q["group"] in {"二叉树", "图论", "回溯", "二分查找"}]
    assert len(examples) == 33
    for q in examples:
        example(q)
    edge_cases()
    print("Trees, graphs, backtracking and binary search: 33 examples and edge cases passed")

"""Execute the 35 published examples from hash tables through linked lists."""
from runner import load, ListNode, Node, make_list, list_values


checked = set()


def solve(problem):
    checked.add(problem)
    return load(problem)['Solution']()


# Hash tables
assert solve(1).twoSum([2, 5, 7, 11], 9) == [0, 2]
assert solve(1).twoSum([3, 3], 6) == [0, 1]
groups = solve(49).groupAnagrams(["eat", "tea", "tan", "ate", "bat"])
assert sorted(map(sorted, groups)) == sorted([["ate", "eat", "tea"], ["tan"], ["bat"]])
assert solve(128).longestConsecutive([4, 2, 1, 3, 7, 2]) == 4

# Two pointers, sliding windows and substrings
nums = [0, 1, 0, 3, 12]
solve(283).moveZeroes(nums)
assert nums == [1, 3, 12, 0, 0]
assert solve(11).maxArea([1, 5, 2, 4, 3]) == 9
assert solve(15).threeSum([-1, 0, 1, 2, -1]) == [[-1, -1, 2], [-1, 0, 1]]
assert solve(15).threeSum([0] * 5) == [[0, 0, 0]]
assert solve(42).trap([2, 0, 3, 0, 1]) == 3
assert solve(3).lengthOfLongestSubstring("abba") == 2
assert solve(438).findAnagrams("cbabad", "abc") == [0]
assert solve(438).findAnagrams("abab", "ab") == [0, 1, 2]
assert solve(560).subarraySum([3, 4, -4, 7], 7) == 3
assert solve(560).subarraySum([1, -1, 1], 1) == 3
assert solve(560).subarraySum([0, 0], 0) == 3
assert solve(239).maxSlidingWindow([1, 3, -1, -3, 5], 3) == [3, 3, 5]
assert solve(76).minWindow("ABAAC", "AC") == "AC"
assert solve(76).minWindow("ABAAC", "AAC") == "AAC"

# Arrays and matrices
assert solve(53).maxSubArray([-2, 1, -3, 4, -1, 2]) == 5
assert solve(53).maxSubArray([-8, -2, -3]) == -2
assert solve(56).merge([[8, 10], [1, 3], [10, 12], [2, 6]]) == [[1, 6], [8, 12]]
nums = [10, 20, 30, 40, 50]
solve(189).rotate(nums, 2)
assert nums == [40, 50, 10, 20, 30]
assert solve(238).productExceptSelf([2, 3, 4, 5]) == [60, 40, 30, 24]
assert solve(238).productExceptSelf([1, 2, 3, 4]) == [24, 12, 8, 6]
assert solve(238).productExceptSelf([1, 0, 3, 4]) == [0, 12, 0, 0]
assert solve(41).firstMissingPositive([3, 4, -1, 1]) == 2
assert solve(41).firstMissingPositive([1, 1]) == 2
matrix = [[1, 2, 3], [4, 0, 6], [7, 8, 9]]
solve(73).setZeroes(matrix)
assert matrix == [[1, 0, 3], [0, 0, 0], [7, 0, 9]]
matrix = [[1, 0, 3], [4, 5, 6]]
solve(73).setZeroes(matrix)
assert matrix == [[0, 0, 0], [4, 0, 6]]
matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
assert solve(54).spiralOrder(matrix) == [1, 2, 3, 6, 9, 8, 7, 4, 5]
assert solve(54).spiralOrder([[1], [2], [3]]) == [1, 2, 3]
solve(48).rotate(matrix)
assert matrix == [[7, 4, 1], [8, 5, 2], [9, 6, 3]]
assert solve(240).searchMatrix([[1, 4, 7], [2, 5, 8], [3, 6, 9]], 6) is True

# Linked lists. Validate node identity as well as values when references matter.
shared = make_list(["C", "D"])
a, b = ListNode("A", shared), ListNode("B", ListNode("E", shared))
assert solve(160).getIntersectionNode(a, b) is shared
assert solve(160).getIntersectionNode(make_list([1]), make_list([1])) is None
assert list_values(solve(206).reverseList(make_list([1, 2, 3]))) == [3, 2, 1]
for seq, expected in [([1, 2, 2, 1], True), ([1, 2, 1], True), ([1, 2], False)]:
    head = make_list(seq)
    assert solve(234).isPalindrome(head) is expected
    assert list_values(head) == seq
ring = make_list([1, 2, 3, 4])
ring.next.next.next.next = ring.next
assert solve(141).hasCycle(ring) is True
assert solve(142).detectCycle(ring) is ring.next
assert solve(141).hasCycle(make_list([1, 1, 1])) is False
assert solve(142).detectCycle(make_list([1, 1, 1])) is None
a, b = make_list([1, 3]), make_list([2, 4])
assert list_values(solve(21).mergeTwoLists(a, b)) == [1, 2, 3, 4]
a, b = make_list([2, 4, 3]), make_list([5, 6, 4])
assert list_values(solve(2).addTwoNumbers(a, b)) == [7, 0, 8]
assert list_values(solve(2).addTwoNumbers(make_list([9]), make_list([1]))) == [0, 1]
seq = [1, 2, 3, 4, 5]
assert list_values(solve(19).removeNthFromEnd(make_list(seq), 2)) == [1, 2, 3, 5]
assert list_values(solve(19).removeNthFromEnd(make_list(seq), 5)) == [2, 3, 4, 5]
assert list_values(solve(24).swapPairs(make_list(seq))) == [2, 1, 4, 3, 5]
assert list_values(solve(25).reverseKGroup(make_list(seq), 3)) == [3, 2, 1, 4, 5]
for values in (["A", "B", "C"], [1, 1, 1]):
    a, b, c = map(Node, values)
    a.next, b.next, a.random, c.random = b, c, c, a
    copy = solve(138).copyRandomList(a)
    assert list_values(copy) == list_values(a) == values
    assert {copy, copy.next, copy.next.next}.isdisjoint({a, b, c})
    assert copy.random is copy.next.next
    assert copy.next.random is None and copy.next.next.random is copy
assert list_values(solve(148).sortList(make_list([4, 2, 1, 3]))) == [1, 2, 3, 4]
lists = [make_list(seq) for seq in ([1, 4], [2, 5], [3])]
assert list_values(solve(23).mergeKLists(lists)) == [1, 2, 3, 4, 5]
assert list_values(solve(23).mergeKLists([make_list([1]), None, make_list([1])])) == [1, 1]
cache = load(146)['LRUCache'](2)
checked.add(146)
cache.put(1, 10)
cache.put(2, 20)
assert cache.get(1) == 10
cache.put(3, 30)
assert cache.get(2) == -1
cache.put(1, 11)
cache.put(4, 40)
assert cache.get(1) == 11 and cache.get(3) == -1 and cache.get(4) == 40
assert len(checked) == 35
print(f"Verified {len(checked)} lessons from hash tables through linked lists.")

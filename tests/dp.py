"""Check displayed examples from the stack, heap, greedy, DP and tricks lessons."""
from ast import literal_eval, parse
from json import loads

from runner import lessons, load


# The method name is part of each problem's submission contract.
METHODS = {
    20: 'isValid', 394: 'decodeString', 739: 'dailyTemperatures',
    84: 'largestRectangleArea', 215: 'findKthLargest', 347: 'topKFrequent',
    121: 'maxProfit', 55: 'canJump', 45: 'jump', 763: 'partitionLabels',
    70: 'climbStairs', 118: 'generate', 198: 'rob', 279: 'numSquares',
    322: 'coinChange', 139: 'wordBreak', 300: 'lengthOfLIS',
    152: 'maxProduct', 416: 'canPartition', 32: 'longestValidParentheses',
    62: 'uniquePaths', 64: 'minPathSum', 5: 'longestPalindrome',
    1143: 'longestCommonSubsequence', 72: 'minDistance',
    136: 'singleNumber', 169: 'majorityElement', 75: 'sortColors',
    31: 'nextPermutation', 287: 'findDuplicate',
}


def displayed_examples():
    for problem, method in METHODS.items():
        question = lessons[problem]
        # Parse the exact input string shown on the site, accepting literals only.
        call = parse('solve(' + question['input'] + ')', mode='eval').body
        args = {kw.arg: literal_eval(kw.value) for kw in call.keywords}
        expected = loads(question['output'])
        solve = getattr(load(problem)['Solution'](), method)
        got = solve(**args)
        if problem in (31, 75):
            assert got is None, (problem, 'should modify nums in place')
            got = args['nums']
        elif problem == 347:
            expected, got = sorted(expected), sorted(got)
        assert got == expected, (problem, expected, got)

    stack = load(155)['MinStack']()
    observations = []
    for command in lessons[155]['input'].split(', '):
        call = parse(command, mode='eval').body
        op = call.func.id
        assert op in ('push', 'pop', 'getMin', 'top')
        result = getattr(stack, op)(*(literal_eval(a) for a in call.args))
        if op in ('getMin', 'top'):
            observations.append(result)
    assert observations == [1, 3] and stack.top() == 3
    assert lessons[155]['output'] == '两次查询依次返回 1、3'

    finder = load(295)['MedianFinder']()
    medians = []
    series = lessons[295]['input'].split('，')[0].removeprefix('依次加入 ')
    for value in map(int, series.split(', ')):
        finder.addNum(value)
        medians.append(finder.findMedian())
    assert medians == loads(lessons[295]['output'])


def edge_cases():
    def solve(problem, *args):
        return getattr(load(problem)['Solution'](), METHODS[problem])(*args)

    assert not solve(20, '([)]') and not solve(20, ']')
    stack = load(155)['MinStack']()
    for x in (2, 1, 1):
        stack.push(x)
    stack.pop()
    assert stack.getMin() == stack.top() == 1
    assert solve(394, '12[x]2[yz]a') == 'x' * 12 + 'yzyza'
    assert solve(739, [77, 77]) == [0, 0]
    assert solve(84, [2, 2, 2]) == 6
    assert solve(215, [4, 4, 3], 2) == 4
    assert solve(347, [-1, -1, 0], 1) == [-1]
    finder = load(295)['MedianFinder']()
    for x in (-5, -3, -3, -1):
        finder.addNum(x)
    assert finder.findMedian() == -3
    assert solve(121, [6, 5, 4]) == 0
    assert solve(55, [0]) and not solve(55, [0, 1])
    assert solve(45, [0]) == 0
    assert solve(763, 'aabbcca') == [7]
    assert solve(70, 1) == 1
    assert solve(118, 1) == [[1]]
    assert solve(198, [2, 1, 1, 2]) == 4
    assert solve(279, 12) == 3
    assert solve(322, [2], 3) == -1 and solve(322, [2], 0) == 0
    assert not solve(139, 'catsandog', ['cats', 'dog', 'sand', 'and', 'cat'])
    assert solve(300, [3, 3, 3]) == 1
    assert solve(152, [-1]) == -1 and solve(152, [-2, 0, -1]) == 0
    assert not solve(416, [1, 2, 5]) and not solve(416, [2, 3])
    assert solve(32, '') == 0 and solve(32, ')()())') == 4
    assert solve(62, 1, 10) == 1
    assert solve(64, [[1], [2], [0]]) == 3
    assert solve(5, 'babad') in ('bab', 'aba')
    assert solve(1143, 'abc', 'xyz') == 0
    assert solve(72, '', 'abc') == 3 and solve(72, 'horse', 'ros') == 3
    assert solve(136, [-2, 3, 3]) == -2
    assert solve(169, [1, 3, 3]) == 3
    nums = [2, 2, 0, 0]
    solve(75, nums)
    assert nums == [0, 0, 2, 2]
    nums = [3, 2, 2, 1]
    solve(31, nums)
    assert nums == [1, 2, 2, 3]
    nums = [1, 1]
    assert solve(287, nums) == 1 and nums == [1, 1]


if __name__ == '__main__':
    displayed_examples()
    edge_cases()
    print('32 examples and associated edge cases passed (stack through tricks)')

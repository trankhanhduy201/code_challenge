/**
 * Task: Provide 3 unique implementations of sum_to_n function
 * Input: n - any integer
 * Output: summation to n (e.g., sum_to_n(5) === 15)
 */

/**
 * Helper function: Determine the sign of a number
 * @param {number} n - Input number
 * @returns {number} -1 if negative, 1 otherwise
 */
const getSign = (n) => n < 0 ? -1 : 1;

/**
 * Implementation A: Using a for loop
 * Time Complexity: O(n)
 * Space Complexity: O(1)
 */
var sum_to_n_a = function(n) {
    const sign = getSign(n);
    let sum = 0;
    for (let i = 1; i <= Math.abs(n); i++) {
        sum += i;
    }
    return sum * sign;
};

/**
 * Implementation B: Using the mathematical formula
 * Formula: n * (n + 1) / 2
 * Time Complexity: O(1)
 * Space Complexity: O(1)
 */
var sum_to_n_b = function(n) {
    const sign = getSign(n);
    const absN = Math.abs(n);
    return ((absN * (absN + 1)) / 2) * sign;
};

/**
 * Implementation C: Using recursion
 * Time Complexity: O(n)
 * Space Complexity: O(n) due to call stack
 */
var sum_to_n_c = function(n) {
    const sign = getSign(n);
    const sum_to_n = (n) => {
        if (n === 0) return 0;
        return n + sum_to_n(n - (1 * sign));
    }
    return sum_to_n(n);
};

// Test cases
console.log(sum_to_n_a(5)); // Expected: 15
console.log(sum_to_n_b(5)); // Expected: 15
console.log(sum_to_n_c(5)); // Expected: 15

console.log(sum_to_n_a(10)); // Expected: 55
console.log(sum_to_n_b(10)); // Expected: 55
console.log(sum_to_n_c(10)); // Expected: 55

console.log(sum_to_n_a(0)); // Expected: 0
console.log(sum_to_n_b(0)); // Expected: 0
console.log(sum_to_n_c(0)); // Expected: 0

console.log(sum_to_n_a(-5)); // Expected: -15
console.log(sum_to_n_b(-5)); // Expected: -15
console.log(sum_to_n_c(-5)); // Expected: -15

console.log(sum_to_n_a(-10)); // Expected: -55
console.log(sum_to_n_b(-10)); // Expected: -55
console.log(sum_to_n_c(-10)); // Expected: -55
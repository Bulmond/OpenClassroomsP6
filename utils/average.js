module.exports = (array) => {
    const average = array.reduce((a, b) => a + b);
    return (average / array.length).toFixed(1);
};

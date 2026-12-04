describe("Title screen Start button", function () {
  it("accepts clicks inside the button and ignores clicks outside it", function () {
    const canvas = { width: 1000, height: 800 };
    expect(mouseOverButton(500, 600, canvas.width, canvas.height)).toBe(true);
    expect(mouseOverButton(100, 600, canvas.width, canvas.height)).toBe(false);
  });
});

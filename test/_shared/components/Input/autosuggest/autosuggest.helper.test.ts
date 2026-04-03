import { extractWhat3wordsFragment } from "../../../../../src/_shared/components/Input/autosuggest/autosuggest.helper";

describe("extractWhat3wordsFragment", () => {
  it("returns the first triple when the string is plain dot-separated words with more than three segments", () => {
    // Arrange
    const input = "also.both.backalso.both.ba";

    // Act
    const actual = extractWhat3wordsFragment(input);

    // Assert
    expect(actual).toBe("also.both.backalso");
  });

  it("returns a valid triple after trimming surrounding whitespace", () => {
    // Arrange
    const input = "  filled.count.lamp  ";

    // Act
    const actual = extractWhat3wordsFragment(input);

    // Assert
    expect(actual).toBe("filled.count.lamp");
  });

  it("returns null when there are fewer than three segments in the plain form", () => {
    // Arrange
    const input = "only.two";

    // Act
    const actual = extractWhat3wordsFragment(input);

    // Assert
    expect(actual).toBeNull();
  });

  it("returns null for an empty string", () => {
    // Arrange
    const input = "";

    // Act
    const actual = extractWhat3wordsFragment(input);

    // Assert
    expect(actual).toBeNull();
  });

  it("uses the regex path when the string contains consecutive dots so it is not plain form", () => {
    // Arrange
    const input = "prefix a..b.c.d suffix";

    // Act
    const actual = extractWhat3wordsFragment(input);

    // Assert
    expect(actual).toBe("b.c.d");
  });

  it("extracts the first triple embedded in surrounding text via the regex path", () => {
    // Arrange
    const input = "Go to filled.count.lamp please";

    // Act
    const actual = extractWhat3wordsFragment(input);

    // Assert
    expect(actual).toBe("filled.count.lamp");
  });

  it("returns null when no triple pattern matches", () => {
    // Arrange
    const input = "no valid pattern here";

    // Act
    const actual = extractWhat3wordsFragment(input);

    // Assert
    expect(actual).toBeNull();
  });

  it("returns null when a plain-form segment fails the word segment pattern", () => {
    // Arrange
    const input = "bad-.bad.bad";

    // Act
    const actual = extractWhat3wordsFragment(input);

    // Assert
    expect(actual).toBeNull();
  });
});

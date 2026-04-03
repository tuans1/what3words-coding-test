describe("Autosuggest basic — search and select", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/v3/autosuggest*", {
      fixture: "w3w-autosuggest.json",
    }).as("autosuggest");
  });

  it("shows the suggestion list and sets the input to prefix + words after selection", () => {
    cy.visit("/");

    cy.get("#w3w-autosuggest").focus();
    cy.get("#w3w-autosuggest").clear();
    cy.get("#w3w-autosuggest").type("filled.count.lamp");

    cy.wait("@autosuggest");

    cy.get("#w3w-autosuggest")
      .closest(".autosuggest")
      .find('[data-testid="autosuggest-item"]')
      .first()
      .click();

    cy.get("#w3w-autosuggest").should("have.value", "///filled.count.lamp");
  });
});

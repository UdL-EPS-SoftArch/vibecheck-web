@part-c @event-form-recovery
Feature: Recover from event form errors without losing a draft
  Background:
    Given I open the main page
    When I click the button "Login"
    And I enter "demo" and "password"
    Then I should see the user page for "demo"

  Scenario: Retry a failed lookup without losing the title
    When I open the event form with the first subcategory request offline
    Then I should see the form error "Could not load subcategories."
    When I enter a draft title and retry loading subcategories
    Then I can select a subcategory and the title is preserved

  Scenario: A second submission cannot create a duplicate event
    When I open the new event page
    And I fill the event form with title "E2E Single submission" and a future date
    And I submit the event form twice in quick succession
    Then I should be on the page of the event "E2E Single submission"
    And only one event creation request was sent

  Scenario: A rejected save keeps the draft editable
    When I open the new event page
    And I fill the event form with title "E2E Session change" and a future date
    And the next event creation returns an authentication error
    And I submit the event form
    Then I should see the form error "You must be logged in to do this."
    And the event title "E2E Session change" remains editable

  Scenario: Reject values outside the supported numeric range
    When I open the new event page
    And I fill the event form with title "E2E Invalid numbers" and a future date
    And I enter too many participants and a fractional cent
    And I submit the event form
    Then I should see the form error "Max participants cannot exceed 2147483647"
    And I should see the form error "Use at most two decimal places"

@login @regression
Feature: Login Functionality
  As a registered user
  I want to log into the application
  So that I can access my dashboard

  Background:
    Given User launches the application

  @smoke @positive
  Scenario: Successful Login
    When User enters valid username and password
    And User clicks on Login button
    Then User should be redirected to Dashboard page

  @negative
  Scenario Outline: Unsuccessful login with invalid credentials
    When User enters username "<username>" and password "<password>"
    And User clicks on Login button
    Then User should see an error message "<message>"

    Examples:
      | username        | password       | message                                                                   |
      | locked_out_user | secret_sauce   | Epic sadface: Sorry, this user has been locked out.                       |
      | standard_user   | wrong_password | Epic sadface: Username and password do not match any user in this service |
      |                 | secret_sauce   | Epic sadface: Username is required                                         |

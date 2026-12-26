# Loan Refusal Checker (Nigeria)

**Open it:** https://surur-arch.github.io/loan-refusal-checker/

**See a filled-in example:** https://surur-arch.github.io/loan-refusal-checker/#example

![The letter to the lender, with the legal basis of each paragraph in the margin](screenshot.png)

A machine can refuse a loan in seconds. Nigeria's Data Protection Act, 2023 lets the person refused ask for human intervention and contest the decision, but it does not say in terms that the lender must give its reasons. Other rules fill part of the gap, depending on who licenses the lender and whether it used a credit report. To learn where they stand, a borrower would have to read two Acts, a directive, two sets of regulations and a set of guidelines.

This page does that work. It asks seven questions and gives back three things:

1. where the borrower stands, point by point, with the section relied on
2. a letter to the lender asking for a review by a person and for the reasons
3. what to do next, in order, with dates

It grew out of my article, [Automated Credit Decisions and the Right to Human Review under the Nigeria Data Protection Act 2023](https://www.academia.edu/184158518/AUTOMATED_CREDIT_DECISIONS_AND_THE_RIGHT_TO_HUMAN_REVIEW_UNDER_THE_NIGERIA_DATA_PROTECTION_ACT_2023).

## It says how firm the law is

Legal tools often sound equally sure of everything. This one marks each point in one of three ways:

| Mark | Meaning |
| --- | --- |
| Written in the law | The words of an Act, regulation or guideline say it |
| My reading | The words can be disputed, and a court could disagree with me |
| Nothing found | I looked for a rule and found none |

The same marks appear in the margin of the letter, so a borrower knows which requests are rights and which are arguments.

## Privacy

Everything runs on the user's own device. The page has no tracking, keeps nothing and is barred by its own security settings from sending data anywhere.

## The files

| File | What it holds |
| --- | --- |
| `rules.js` | All the law: the questions, the points, the letter, the steps and the dates |
| `rules.test.js` | The tests |
| `page.js`, `style.css`, `index.html` | The page |

The tests go through all 648 combinations of answers. They check that each gives a complete letter, that section 37 is cited only where it can apply, and that the rules on credit reports and on Central Bank lenders appear only in the right cases. To run them, install Node.js and type `node --test`.

## Limits

- The law is stated as at 13 December 2026. This is general information and not legal advice.
- On that date I had found no Nigerian judgment applying section 37 to a refusal of credit.
- An appeal has been reported against the judgment that upheld the lending regulations of 2025.
- Working days leave out weekends but not public holidays.
- Loans to companies and claims of discrimination are not covered.

## Author

Abdulrahman Nurudeen Surur, final-year LL.B student, Faculty of Law, University of Ilorin

- Email: abdulrahmansurur21@gmail.com
- Phone: 07049893980

# Loanwise — Java + HTML/CSS/JavaScript

A responsive loan eligibility and EMI amortization website.

## Frontend
- `src/main/resources/static/index.html` — page structure
- `src/main/resources/static/styles.css` — styling and animations
- `src/main/resources/static/app.js` — interactive UI and API calls

## Java backend
- `LoanwiseApplication.java` — starts the Spring Boot application
- `LoanController.java` — REST endpoint
- `LoanCalculatorService.java` — eligibility checks, EMI and amortization calculations
- `LoanRequest.java`, `LoanResponse.java` — request and response models

## No XML build file
This project uses Gradle Groovy build files (`build.gradle` and `settings.gradle`) instead of Maven's `pom.xml`.

## Requirements
- Java 17+
- Gradle 8+ (or use Gradle installed in your IDE)

## Run
In the project folder, run:

```bash
gradle bootRun
```

Then open http://localhost:8080

## API
`POST /api/loan/analyze`

Sample request:

```json
{
  "loanAmount": 800000,
  "annualInterestRate": 10.5,
  "tenureMonths": 60,
  "monthlyIncome": 65000,
  "existingEmi": 5000,
  "age": 25,
  "creditScore": 760,
  "employmentType": "Salaried",
  "employmentMonths": 24
}
```

## Important
The eligibility thresholds in this project are illustrative sample rules only, not universal lender criteria or a loan approval. No credit bureau is contacted.

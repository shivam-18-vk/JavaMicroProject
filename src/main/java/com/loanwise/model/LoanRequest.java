package com.loanwise.model;

public record LoanRequest(
    double loanAmount,
    double annualInterestRate,
    int tenureMonths,
    double monthlyIncome,
    double existingEmi,
    int age,
    int creditScore,
    String employmentType,
    int employmentMonths
) {}

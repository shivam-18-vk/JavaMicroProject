package com.loanwise.model;

import java.util.List;

public record LoanResponse(
    String status,
    String summary,
    double monthlyEmi,
    double totalInterest,
    double totalPayment,
    double maxAffordableEmi,
    double debtToIncomePercent,
    List<String> reasons,
    List<Installment> schedule
) {
    public record Installment(int month, double openingBalance, double emi,
                              double principal, double interest, double closingBalance) {}
}

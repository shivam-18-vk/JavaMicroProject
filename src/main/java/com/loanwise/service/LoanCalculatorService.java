package com.loanwise.service;

import com.loanwise.model.LoanRequest;
import com.loanwise.model.LoanResponse;
import com.loanwise.model.LoanResponse.Installment;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
public class LoanCalculatorService {
    public LoanResponse analyze(LoanRequest r) {
        validate(r);
        double monthlyRate = r.annualInterestRate() / 1200.0;
        double emi = calculateEmi(r.loanAmount(), monthlyRate, r.tenureMonths());
        double maxAffordableEmi = Math.max(0, r.monthlyIncome() * 0.50 - r.existingEmi());
        double debtRatio = r.monthlyIncome() == 0 ? 100 :
            ((r.existingEmi() + emi) / r.monthlyIncome()) * 100.0;

        List<String> reasons = new ArrayList<>();
        if (r.age() < 21 || r.age() > 60) reasons.add("Age should be between 21 and 60 for this sample rule.");
        if (r.creditScore() < 650) reasons.add("A credit score of 650 or above is used as the sample minimum.");
        if (r.monthlyIncome() <= 0) reasons.add("Enter a valid monthly income.");
        if (r.existingEmi() + emi > r.monthlyIncome() * 0.50)
            reasons.add("Existing EMIs plus the proposed EMI exceed 50% of monthly income.");
        if (r.employmentMonths() < 6) reasons.add("At least 6 months of employment/business continuity is used as the sample rule.");

        String status = reasons.isEmpty() ? "ELIGIBLE" : "REVIEW REQUIRED";
        String summary = reasons.isEmpty()
            ? "Your inputs meet the sample eligibility rules. This is not a lender approval."
            : "One or more sample checks need attention. Review the notes below.";
        List<Installment> schedule = buildSchedule(r.loanAmount(), monthlyRate, r.tenureMonths(), emi);
        double totalPayment = emi * r.tenureMonths();
        return new LoanResponse(status, summary, round(emi), round(totalPayment - r.loanAmount()),
            round(totalPayment), round(maxAffordableEmi), round(debtRatio), reasons, schedule);
    }

    private double calculateEmi(double principal, double rate, int months) {
        if (rate == 0) return principal / months;
        double factor = Math.pow(1 + rate, months);
        return principal * rate * factor / (factor - 1);
    }

    private List<Installment> buildSchedule(double principal, double rate, int months, double emi) {
        List<Installment> rows = new ArrayList<>();
        double balance = principal;
        for (int month = 1; month <= months; month++) {
            double opening = balance;
            double interest = opening * rate;
            double principalPaid = Math.min(opening, emi - interest);
            balance = Math.max(0, opening - principalPaid);
            if (month == months || balance < 0.01) balance = 0;
            rows.add(new Installment(month, round(opening), round(emi), round(principalPaid),
                round(interest), round(balance)));
        }
        return rows;
    }

    private void validate(LoanRequest r) {
        if (r == null || r.loanAmount() <= 0 || r.annualInterestRate() < 0 ||
            r.tenureMonths() < 1 || r.tenureMonths() > 360 ||
            r.monthlyIncome() < 0 || r.existingEmi() < 0 ||
            r.age() < 18 || r.creditScore() < 300 || r.creditScore() > 900 ||
            r.employmentMonths() < 0) {
            throw new IllegalArgumentException("Please enter valid values. Tenure must be 1–360 months and credit score 300–900.");
        }
    }
    private double round(double value) { return Math.round(value * 100.0) / 100.0; }
}

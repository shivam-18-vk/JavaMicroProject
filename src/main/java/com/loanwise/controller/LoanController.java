package com.loanwise.controller;

import com.loanwise.model.LoanRequest;
import com.loanwise.model.LoanResponse;
import com.loanwise.service.LoanCalculatorService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/loan")
@CrossOrigin
public class LoanController {
    private final LoanCalculatorService service;
    public LoanController(LoanCalculatorService service) { this.service = service; }

    @PostMapping("/analyze")
    public LoanResponse analyze(@RequestBody LoanRequest request) {
        return service.analyze(request);
    }
}

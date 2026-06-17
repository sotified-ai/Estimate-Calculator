export const PRODUCTIVITY_MODELS = {
  Traditional: {
    name: 'Traditional',
    description: 'Conservative model assuming mostly manual testing',
    design: { low: 0.2, medium: 0.35, high: 0.7 },
    execution: { low: 0.2, medium: 0.35, high: 0.75 },
  },
  'AI Assisted': {
    name: 'AI Assisted',
    description: 'AI-assisted test case generation with mandatory QA review',
    design: { low: 0.05, medium: 0.075, high: 0.2 },
    execution: { low: 0.15, medium: 0.25, high: 0.5 },
  },
  'Enterprise Banking': {
    name: 'Enterprise Banking',
    description: 'Designed for complex regulated environments',
    design: { low: 0.15, medium: 0.25, high: 0.5 },
    execution: { low: 0.2, medium: 0.4, high: 1 },
  },
  'Aggressive Proposal': {
    name: 'Aggressive Proposal',
    description: 'Optimized for competitive commercial proposals',
    design: { low: 0.05, medium: 0.075, high: 0.2 },
    execution: { low: 0.1, medium: 0.2, high: 0.4 },
  },
  Custom: {
    name: 'Custom',
    description: 'Allows manual override of productivity assumptions',
    design: { low: 0.2, medium: 0.35, high: 0.7 },
    execution: { low: 0.2, medium: 0.35, high: 0.75 },
  },
}

export const RISK_LEVELS = {
  None: 0,
  Low: 0.05,
  Medium: 0.1,
  High: 0.15,
  Critical: 0.2,
}

export const PLANNING_MODES = [
  'Estimate Team Size',
  'Estimate Duration',
  'Estimate Capacity Gap',
]

export function calculate(inputs) {
  const {
    totalTestCases,
    lowComplexityPct,
    medComplexityPct,
    highComplexityPct,
    newTCPercent,
    updatedTCPercent,
    sitCycles,
    uatCycles,
    regressionCoveragePct,
    updateEffortFactorPct,
    smokeTestPct,
    expectedDefects,
    faultVerificationPct,
    faultVerificationEffortPerDefect,
    workingHoursPerDay,
    workingDaysPerMonth,
    resourceCostPerMonth,
    projectDuration,
    teamSize,
    planningPct,
    optionalTestManagementPct,
    testClosurePct,
    planningMode,
    productivityModel,
    customDesignLow,
    customDesignMed,
    customDesignHigh,
    customExecLow,
    customExecMed,
    customExecHigh,
    riskPlanning,
    riskDesign,
    riskExecution,
    riskRegression,
    riskFaultVerification,
    riskClosure,
  } = inputs

  const model = PRODUCTIVITY_MODELS[productivityModel]
  let designRate = { ...model.design }
  let execRate = { ...model.execution }

  if (productivityModel === 'Custom') {
    designRate = {
      low: customDesignLow || 0.2,
      medium: customDesignMed || 0.35,
      high: customDesignHigh || 0.7,
    }
    execRate = {
      low: customExecLow || 0.2,
      medium: customExecMed || 0.35,
      high: customExecHigh || 0.75,
    }
  }

  // ========== 1. COMPLEXITY SPLIT & NEW/UPDATE BREAKDOWN ==========
  const lowCases = totalTestCases * lowComplexityPct
  const medCases = totalTestCases * medComplexityPct
  const highCases = totalTestCases * highComplexityPct

  const newLowCases = Math.round(lowCases * newTCPercent)
  const newMedCases = Math.round(medCases * newTCPercent)
  const newHighCases = Math.round(highCases * newTCPercent)
  const totalNewCases = newLowCases + newMedCases + newHighCases

  const updatedLowCases = Math.round(lowCases * updatedTCPercent)
  const updatedMedCases = Math.round(medCases * updatedTCPercent)
  const updatedHighCases = Math.round(highCases * updatedTCPercent)
  const totalUpdatedCases = updatedLowCases + updatedMedCases + updatedHighCases

  const totalRunnableCases = totalNewCases + totalUpdatedCases

  // Smoke test deduction
  const smokeTestCases = Math.round(totalRunnableCases * smokeTestPct)
  const remainingCases = totalRunnableCases - smokeTestCases

  const remainingLow = Math.round(remainingCases * lowComplexityPct)
  const remainingMed = Math.round(remainingCases * medComplexityPct)
  const remainingHigh = Math.round(remainingCases * highComplexityPct)

  // ========== 2. DESIGN EFFORT ==========
  const newLowDesign = newLowCases * designRate.low
  const newMedDesign = newMedCases * designRate.medium
  const newHighDesign = newHighCases * designRate.high

  const updatedLowDesign = updatedLowCases * designRate.low * updateEffortFactorPct
  const updatedMedDesign = updatedMedCases * designRate.medium * updateEffortFactorPct
  const updatedHighDesign = updatedHighCases * designRate.high * updateEffortFactorPct

  const totalDesignHours =
    newLowDesign + newMedDesign + newHighDesign +
    updatedLowDesign + updatedMedDesign + updatedHighDesign
  const totalDesignMD = totalDesignHours / workingHoursPerDay

  // ========== 3. EXECUTION EFFORT ==========
  const totalLowRunnable = newLowCases + updatedLowCases
  const totalMedRunnable = newMedCases + updatedMedCases
  const totalHighRunnable = newHighCases + updatedHighCases

  // Base execution per cycle
  const baseLowExec = totalLowRunnable * execRate.low
  const baseMedExec = totalMedRunnable * execRate.medium
  const baseHighExec = totalHighRunnable * execRate.high
  const baseExecHours = baseLowExec + baseMedExec + baseHighExec

  // SIT Execution (full scope)
  const sitHours = baseExecHours * sitCycles

  // Smoke test execution
  const smokeLowExec = Math.round(smokeTestCases * lowComplexityPct) * execRate.low
  const smokeMedExec = Math.round(smokeTestCases * medComplexityPct) * execRate.medium
  const smokeHighExec = Math.round(smokeTestCases * highComplexityPct) * execRate.high
  const smokeExecHours = smokeLowExec + smokeMedExec + smokeHighExec

  // Remaining base execution (for UAT/Regression)
  const remainingLowExec = remainingLow * execRate.low
  const remainingMedExec = remainingMed * execRate.medium
  const remainingHighExec = remainingHigh * execRate.high
  const remainingBaseExec = remainingLowExec + remainingMedExec + remainingHighExec

  // UAT Execution
  let uat1Hours = 0
  let uat2Hours = 0
  let additionalUATHours = 0

  if (uatCycles >= 1) uat1Hours = remainingBaseExec * 0.75
  if (uatCycles >= 2) uat2Hours = remainingBaseExec * 0.6
  if (uatCycles > 2) additionalUATHours = remainingBaseExec * 0.4 * (uatCycles - 2)

  // Regression Execution
  const regressionHours = remainingBaseExec * regressionCoveragePct

  // Total Execution
  const totalExecHours =
    sitHours + smokeExecHours + uat1Hours + uat2Hours +
    additionalUATHours + regressionHours

  // ========== 4. FAULT VERIFICATION ==========
  const fvDefects = Math.round(expectedDefects * faultVerificationPct)
  const fvHours = fvDefects * faultVerificationEffortPerDefect
  const fvMD = fvHours / workingHoursPerDay

  // ========== 5. ADDITIONAL EFFORT ==========
  const planningHours = planningPct * (totalDesignHours + totalExecHours)
  const testManagementHours = optionalTestManagementPct * (totalDesignHours + totalExecHours)
  const testClosureHours = testClosurePct * (totalDesignHours + totalExecHours)
  const totalAdditionalHours = planningHours + testManagementHours + testClosureHours
  const totalAdditionalMD = totalAdditionalHours / workingHoursPerDay

  // ========== 6. TOTAL EFFORT ==========
  const totalHours =
    totalDesignHours + sitHours + smokeExecHours +
    uat1Hours + uat2Hours + additionalUATHours +
    regressionHours + fvHours + planningHours + testManagementHours + testClosureHours
  const totalMD = totalHours / workingHoursPerDay

  // ========== 7. RESOURCE PLANNING ==========
  let requiredTeamSize = null
  let requiredDuration = null
  let availableCapacity = null
  let capacityGap = null
  let gapStatus = null

  if (planningMode === 'Estimate Team Size') {
    requiredTeamSize = Math.ceil(totalMD / projectDuration)
  } else if (planningMode === 'Estimate Duration') {
    requiredDuration = Math.ceil(totalMD / teamSize)
  } else if (planningMode === 'Estimate Capacity Gap') {
    availableCapacity = teamSize * projectDuration
    capacityGap = availableCapacity - totalMD
    gapStatus = capacityGap >= 0 ? 'Surplus' : 'Shortfall'
  }

  // ========== 8. COST CALCULATION ==========
  const dailyCost = resourceCostPerMonth / workingDaysPerMonth
  const totalCost = totalMD * dailyCost
  const costPerTC = totalTestCases > 0 ? totalCost / totalTestCases : 0
  const totalCycles = sitCycles + uatCycles + (regressionCoveragePct > 0 ? 1 : 0)
  const costPerCycle = totalCycles > 0 ? totalCost / totalCycles : 0

  // ========== RISK CONTINGENCY ==========
  const riskMultipliers = {
    planning: RISK_LEVELS[riskPlanning] || 0,
    design: RISK_LEVELS[riskDesign] || 0,
    execution: RISK_LEVELS[riskExecution] || 0,
    regression: RISK_LEVELS[riskRegression] || 0,
    faultVerification: RISK_LEVELS[riskFaultVerification] || 0,
    closure: RISK_LEVELS[riskClosure] || 0,
  }

  const riskDesignAdd = totalDesignHours * riskMultipliers.design
  const riskExecAdd = (sitHours + smokeExecHours + uat1Hours + uat2Hours + additionalUATHours) * riskMultipliers.execution
  const riskRegressionAdd = regressionHours * riskMultipliers.regression
  const riskFVAdd = fvHours * riskMultipliers.faultVerification
  const riskPlanningAdd = planningHours * riskMultipliers.planning
  const riskClosureAdd = testClosureHours * riskMultipliers.closure

  const totalRiskAddHours = riskDesignAdd + riskExecAdd + riskRegressionAdd + riskFVAdd + riskPlanningAdd + riskClosureAdd
  const totalRiskAddMD = totalRiskAddHours / workingHoursPerDay

  const totalWithRiskHours = totalHours + totalRiskAddHours
  const totalWithRiskMD = totalWithRiskHours / workingHoursPerDay
  const totalWithRiskCost = totalWithRiskMD * dailyCost

  return {
    // Section 1: Complexity Split
    complexitySplit: {
      low: { pct: lowComplexityPct, count: lowCases },
      medium: { pct: medComplexityPct, count: medCases },
      high: { pct: highComplexityPct, count: highCases },
    },
    newCases: {
      low: newLowCases,
      medium: newMedCases,
      high: newHighCases,
      total: totalNewCases,
    },
    updatedCases: {
      low: updatedLowCases,
      medium: updatedMedCases,
      high: updatedHighCases,
      total: totalUpdatedCases,
    },
    totalRunnableCases,
    smokeTestCases,
    remainingCases: {
      total: remainingCases,
      low: remainingLow,
      medium: remainingMed,
      high: remainingHigh,
    },

    // Section 2: Design
    design: {
      newLow: newLowDesign,
      newMed: newMedDesign,
      newHigh: newHighDesign,
      updatedLow: updatedLowDesign,
      updatedMed: updatedMedDesign,
      updatedHigh: updatedHighDesign,
      totalHours: totalDesignHours,
      totalMD: totalDesignMD,
    },

    // Section 3: Execution
    execution: {
      baseExecHours,
      sit: { hours: sitHours, md: sitHours / workingHoursPerDay },
      smoke: {
        low: smokeLowExec,
        medium: smokeMedExec,
        high: smokeHighExec,
        hours: smokeExecHours,
        md: smokeExecHours / workingHoursPerDay,
      },
      uat: {
        remainingBase: remainingBaseExec,
        uat1: { hours: uat1Hours, md: uat1Hours / workingHoursPerDay },
        uat2: { hours: uat2Hours, md: uat2Hours / workingHoursPerDay },
        additional: { hours: additionalUATHours, md: additionalUATHours / workingHoursPerDay },
      },
      regression: { hours: regressionHours, md: regressionHours / workingHoursPerDay },
      totalHours: totalExecHours,
      totalMD: totalExecHours / workingHoursPerDay,
    },

    // Section 4: Fault Verification
    faultVerification: {
      defects: fvDefects,
      hours: fvHours,
      md: fvMD,
    },

    // Section 5: Additional
    additional: {
      planning: { hours: planningHours, md: planningHours / workingHoursPerDay },
      testManagement: { hours: testManagementHours, md: testManagementHours / workingHoursPerDay },
      testClosure: { hours: testClosureHours, md: testClosureHours / workingHoursPerDay },
      totalHours: totalAdditionalHours,
      totalMD: totalAdditionalMD,
    },

    // Section 6: Totals
    totals: {
      design: { hours: totalDesignHours, md: totalDesignMD },
      sit: { hours: sitHours, md: sitHours / workingHoursPerDay },
      smoke: { hours: smokeExecHours, md: smokeExecHours / workingHoursPerDay },
      uat1: { hours: uat1Hours, md: uat1Hours / workingHoursPerDay },
      uat2: { hours: uat2Hours, md: uat2Hours / workingHoursPerDay },
      additionalUAT: { hours: additionalUATHours, md: additionalUATHours / workingHoursPerDay },
      regression: { hours: regressionHours, md: regressionHours / workingHoursPerDay },
      faultVerification: { hours: fvHours, md: fvMD },
      planning: { hours: planningHours, md: planningHours / workingHoursPerDay },
      testManagement: { hours: testManagementHours, md: testManagementHours / workingHoursPerDay },
      testClosure: { hours: testClosureHours, md: testClosureHours / workingHoursPerDay },
      totalHours,
      totalMD,
    },

    // Section 7: Resource Planning
    resourcePlanning: {
      mode: planningMode,
      projectDuration,
      inputTeamSize: teamSize,
      totalMD,
      requiredTeamSize,
      requiredDuration,
      availableCapacity,
      capacityGap,
      gapStatus,
    },

    // Section 8: Cost
    cost: {
      dailyCost,
      totalCost,
      costPerTC,
      costPerCycle,
    },

    // Risk
    risk: {
      multipliers: riskMultipliers,
      additions: {
        design: riskDesignAdd,
        execution: riskExecAdd,
        regression: riskRegressionAdd,
        faultVerification: riskFVAdd,
        planning: riskPlanningAdd,
        closure: riskClosureAdd,
        total: totalRiskAddHours,
        totalMD: totalRiskAddMD,
      },
      totalWithRiskHours,
      totalWithRiskMD,
      totalWithRiskCost,
    },

    // Active rates
    activeRates: {
      design: designRate,
      execution: execRate,
    },
  }
}

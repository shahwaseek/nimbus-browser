package com.nimbus.browser.shared

object Constants {
    const val DEFAULT_MONTHLY_COST_CAP_USD = 30.0
    const val DEFAULT_STEP_BUDGET = 20
    const val DEFAULT_TIME_BUDGET_MS = 600000L

    val RISK_TIERS = mapOf(
        "search" to RiskTier.READ_ONLY,
        "read_page" to RiskTier.READ_ONLY,
        "open_tab" to RiskTier.READ_ONLY,
        "close_tab" to RiskTier.READ_ONLY,
        "fill_field" to RiskTier.REVERSIBLE_WRITE,
        "submit_form" to RiskTier.IRREVERSIBLE,
        "make_payment" to RiskTier.IRREVERSIBLE,
        "delete_data" to RiskTier.IRREVERSIBLE,
        "send_message" to RiskTier.IRREVERSIBLE
    )

    fun getRiskTierForTool(toolName: String): RiskTier {
        return RISK_TIERS[toolName] ?: RiskTier.IRREVERSIBLE
    }
}

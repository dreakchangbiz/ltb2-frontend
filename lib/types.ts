export interface DataPoint {
    year_month: string;
    qty: number;
}

export interface InputPayload {
    path: "A" | "B" | "both";
    install_base?: { year_month: string; build_qty: number }[];
    ship_history?: { year_month: string; ship_qty: number }[];
    mtbf_hours?: number;
    hours_per_year: number;
    nff_pct: number;
    safety_factor: number;
    co: number;
    cu: number;
    remaining_months: number;
    history_window: number;
    path_b_model: "avg" | "croston" | "sba" | "tsb" | "p95";
    mc_iterations?: number;
}

export interface PathAResult {
    available: boolean;
    ltb_qty: number | null;
    gross_requirement: number | null;
    monthly_forecast: number[] | null;
    warning: string | null;
}

export interface PathBResult {
    available: boolean;
    ltb_qty: number | null;
    model_used: string | null;
    monthly_forecast: number[] | null;
    monthly_history: number[] | null;
    warning: string | null;
}

export interface NewsvendorResult {
    critical_fractile: number;
    optimal_qty: number;
    safety_stock: number;
    gross_requirement: number;
    expected_total_cost: number;
}

export interface SensitivityRow {
    scenario: string;
    ltb_qty: number;
    delta_qty: number;
    total_cost: number;
    delta_cost: number;
}

export interface CalculationResult {
    path_a: PathAResult;
    path_b: PathBResult;
    newsvendor: NewsvendorResult;
    recommended_qty: number;
    recommended_path: string;
    sensitivity: SensitivityRow[];
    warnings: string[];
}

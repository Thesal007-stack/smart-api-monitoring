export type ProbeOutcome = {
    success: boolean;
    statusCode: number | null;
    responseTimeMs: number;
    errorMessage: string | null;
};

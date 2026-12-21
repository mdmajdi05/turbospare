"use client";

import { useState } from "react";
import { zipSync, strToU8 } from "fflate";
import { Download, LoaderCircle } from "lucide-react";

type CsvFile = { name: string; csv: string };

export function SeoCsvDownload({ files }: { files: CsvFile[] }) {
    const [downloading, setDownloading] = useState(false);
    const [error, setError] = useState("");

    const download = () => {
        setDownloading(true);
        setError("");

        try {
            const entries = Object.fromEntries(files.map(({ name, csv }) => [name, strToU8(csv)]));
            const archive = zipSync(entries, { level: 6 });
            const url = URL.createObjectURL(new Blob([archive], { type: "application/zip" }));
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = "turbospare-seo-report.zip";
            anchor.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
        } catch {
            setError("The CSV bundle could not be created. Please try again.");
        } finally {
            setDownloading(false);
        }
    };

    return (
        <div className="flex flex-col items-start gap-2 sm:items-end">
            <button type="button" className="btn btn-primary" onClick={download} disabled={downloading}>
                {downloading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Download className="size-4" aria-hidden />}
                {downloading ? "Preparing CSV files…" : "Download SEO CSV files"}
            </button>
            <p className="text-xs text-leaf-100">A ZIP of clearly labelled CSVs, ready for Excel or Google Sheets.</p>
            {error && <p role="alert" className="text-sm text-red-100">{error}</p>}
        </div>
    );
}

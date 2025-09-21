"use client";
import { useState } from "react";
import { Box, Typography, CircularProgress } from "@mui/material";
import { SearchForm } from "@/app/components/SearchForm";
import { ResultsTable } from "@/app/components/ResultsTable";
import { Pagination } from "@/app/components/Pagination";
import { SearchFormValues } from "@/lib/schema";
import { SearchResponse } from "@/lib/types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<null | SearchResponse>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [searchParams, setSearchParams] = useState<SearchFormValues | null>(null);

  async function fetchData(params: SearchFormValues, page: number = 1, itemsPerPage: number = 20) {
    setLoading(true);
    try {
      const searchParams = new URLSearchParams({
        ...params,
        page: page.toString(),
        per_page: itemsPerPage.toString(),
      });
      const res = await fetch(`${API}/api/search?${searchParams}`);
      const json = await res.json();
      setData(json);
    } finally {
      setLoading(false);
    }
  }

  async function onSubmit(values: SearchFormValues) {
    setSearchParams(values);
    setCurrentPage(1);
    await fetchData(values, 1, perPage);
  }

  async function handlePageChange(page: number) {
    if (!searchParams) return;
    setCurrentPage(page);
    await fetchData(searchParams, page, perPage);
  }

  async function handlePerPageChange(itemsPerPage: number) {
    if (!searchParams) return;
    setPerPage(itemsPerPage);
    setCurrentPage(1);
    await fetchData(searchParams, 1, itemsPerPage);
  }

  return (
    <Box sx={{ p: 8 }}>
      <Typography variant="h4" gutterBottom>
        GitHub Popularity Scorer
      </Typography>
      <SearchForm onSubmit={onSubmit} />
      <Box flexDirection="row" justifyContent="center" alignItems="center" textAlign="center" my={2}>
        {loading && <CircularProgress />}
        {data && (
          <>
            <ResultsTable items={data.items} />
            <Pagination
              data={data}
              onPageChange={handlePageChange}
              onPerPageChange={handlePerPageChange}
            />
          </>
        )}
      </Box>
    </Box>
  );
}

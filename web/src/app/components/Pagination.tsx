import { Button, Box, Typography, Select, MenuItem, FormControl, InputLabel } from "@mui/material";
import { SearchResponse } from "@/lib/types";

interface PaginationProps {
  data: SearchResponse;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
}

export function Pagination({ data, onPageChange, onPerPageChange }: PaginationProps) {
  const { page, total_pages, per_page, total, has_next, has_prev } = data;

  const handlePrevious = () => {
    if (has_prev) {
      onPageChange(page - 1);
    }
  };

  const handleNext = () => {
    if (has_next) {
      onPageChange(page + 1);
    }
  };

  const handlePerPageChange = (event: any) => {
    onPerPageChange(parseInt(event.target.value, 10));
  };

  const startItem = (page - 1) * per_page + 1;
  const endItem = Math.min(page * per_page, total);

  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Showing {startItem}-{endItem} of {total} results
        </Typography>
        <FormControl size="small" sx={{ minWidth: 80 }}>
          <InputLabel>Per page</InputLabel>
          <Select
            value={per_page}
            label="Per page"
            onChange={handlePerPageChange}
          >
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={20}>20</MenuItem>
            <MenuItem value={50}>50</MenuItem>
            <MenuItem value={100}>100</MenuItem>
          </Select>
        </FormControl>
      </Box>
      
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Button
          variant="outlined"
          onClick={handlePrevious}
          disabled={!has_prev}
          size="small"
        >
          Previous
        </Button>
        
        <Typography variant="body2" sx={{ mx: 2 }}>
          Page {page} of {total_pages}
        </Typography>
        
        <Button
          variant="outlined"
          onClick={handleNext}
          disabled={!has_next}
          size="small"
        >
          Next
        </Button>
      </Box>
    </Box>
  );
}

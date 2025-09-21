import { Repo } from "@/lib/types";
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Link,
} from "@mui/material";

export function ResultsTable({ items }: { items: Repo[] }) {
  if (!items?.length) return <Typography>No results.</Typography>;
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Repository</TableCell>
            <TableCell align="right">Stars</TableCell>
            <TableCell align="right">Forks</TableCell>
            <TableCell>Updated</TableCell>
            <TableCell align="right">Popularity</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((r) => (
            <TableRow key={r.id}>
              <TableCell>
                <Link href={r.html_url} target="_blank" rel="noreferrer">
                  {r.full_name}
                </Link>
              </TableCell>
              <TableCell align="right">{r.stargazers_count}</TableCell>
              <TableCell align="right">{r.forks_count}</TableCell>
              <TableCell>
                {new Date(r.updated_at).toLocaleDateString()}
              </TableCell>
              <TableCell align="right">{r.popularity_score}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

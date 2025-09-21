import { Button, Grid, TextField, Paper, Typography } from "@mui/material";
import { Formik, Form } from "formik";
import { searchSchema, SearchFormValues } from "@/lib/schema";

const initialValues: SearchFormValues = {
  language: "TypeScript",
  createdAfter: "2023-01-01",
  keywords: "",
};

export function SearchForm({
  onSubmit,
}: {
  onSubmit: (v: SearchFormValues) => void;
}) {
  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        Search Repositories
      </Typography>
      <Formik
        initialValues={initialValues}
        validationSchema={searchSchema}
        onSubmit={(v) => onSubmit(v)}
      >
        {({ errors, touched, handleChange, values }) => (
          <Form>
            <Grid container spacing={2}>
              <Grid size={4}>
                <TextField
                  fullWidth
                  label="Language"
                  name="language"
                  value={values.language}
                  onChange={handleChange}
                  error={!!touched.language && !!errors.language}
                  helperText={touched.language && errors.language}
                />
              </Grid>
              <Grid size={4}>
                <TextField
                  fullWidth
                  label="Earliest Created (YYYY-MM-DD)"
                  name="createdAfter"
                  value={values.createdAfter}
                  onChange={handleChange}
                  error={!!touched.createdAfter && !!errors.createdAfter}
                  helperText={touched.createdAfter && errors.createdAfter}
                />
              </Grid>
              <Grid size={4}>
                <TextField
                  fullWidth
                  label="Keywords (optional)"
                  name="keywords"
                  value={values.keywords || ""}
                  onChange={handleChange}
                  error={!!touched.keywords && !!errors.keywords}
                  helperText={touched.keywords && errors.keywords}
                />
              </Grid>
              <Grid size={12}>
                <Button type="submit" variant="contained">
                  Search
                </Button>
              </Grid>
            </Grid>
          </Form>
        )}
      </Formik>
    </Paper>
  );
}

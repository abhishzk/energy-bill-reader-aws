import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Container, Typography, Box, Divider } from '@mui/material';
import FileUpload from './components/FileUpload';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg">
        <Box sx={{ my: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom>
            Energy Bill Reader
          </Typography>
          <Typography variant="h6" component="h2" gutterBottom color="text.secondary">
            Upload and analyze your energy bills with AI-powered data extraction
          </Typography>
          
          <FileUpload />
          
          <Divider sx={{ my: 4 }} />
          
          <Box sx={{ mt: 4 }}>
            <Typography variant="h5" gutterBottom>
              What We Extract
            </Typography>
            <Typography variant="body1" paragraph>
              Our AI-powered system uses AWS Textract to extract comprehensive data from your energy bills:
            </Typography>
            <Box component="ul" sx={{ pl: 2 }}>
              <li>Account information and customer details</li>
              <li>Billing periods and payment terms</li>
              <li>Usage data with peak/off-peak breakdown</li>
              <li>Tariff details and unit rates</li>
              <li>Financial information with charge breakdowns</li>
              <li>Technical details and carbon footprint data</li>
            </Box>
          </Box>
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
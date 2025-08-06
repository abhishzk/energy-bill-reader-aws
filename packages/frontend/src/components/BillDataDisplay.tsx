import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
} from '@mui/material';
import {
  ExpandMore,
  Business,
  AccountCircle,
  Receipt,
  ElectricBolt,
  AttachMoney,
  Settings,
} from '@mui/icons-material';

interface BillDataDisplayProps {
  extractedData: any;
  confidence: number;
  fileName: string;
}

export default function BillDataDisplay({ extractedData, confidence, fileName }: BillDataDisplayProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  const getConfidenceColor = (conf: number) => {
    if (conf >= 80) return 'success';
    if (conf >= 60) return 'warning';
    return 'error';
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h5" component="h2">
              Extracted Bill Data
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Confidence:
              </Typography>
              <Chip
                label={`${Math.round(confidence)}%`}
                color={getConfidenceColor(confidence)}
                size="small"
              />
            </Box>
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            File: {fileName}
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" gutterBottom>
              Extraction Confidence
            </Typography>
            <LinearProgress
              variant="determinate"
              value={confidence}
              color={getConfidenceColor(confidence)}
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>

          <Grid container spacing={3}>
            {/* Supplier Information */}
            {extractedData.supplierInfo && (
              <Grid item xs={12} md={6}>
                <Accordion defaultExpanded>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Business color="primary" />
                      <Typography variant="h6">Supplier Information</Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography variant="body2">
                        <strong>Name:</strong> {extractedData.supplierInfo.name || 'N/A'}
                      </Typography>
                      {extractedData.supplierInfo.contactInfo?.phone && (
                        <Typography variant="body2">
                          <strong>Phone:</strong> {extractedData.supplierInfo.contactInfo.phone}
                        </Typography>
                      )}
                      {extractedData.supplierInfo.contactInfo?.email && (
                        <Typography variant="body2">
                          <strong>Email:</strong> {extractedData.supplierInfo.contactInfo.email}
                        </Typography>
                      )}
                    </Box>
                  </AccordionDetails>
                </Accordion>
              </Grid>
            )}

            {/* Account Information */}
            {extractedData.accountInfo && (
              <Grid item xs={12} md={6}>
                <Accordion defaultExpanded>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AccountCircle color="primary" />
                      <Typography variant="h6">Account Information</Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography variant="body2">
                        <strong>Account Number:</strong> {extractedData.accountInfo.accountNumber || 'N/A'}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Customer Name:</strong> {extractedData.accountInfo.customerName || 'N/A'}
                      </Typography>
                      {extractedData.accountInfo.mpanMprn && (
                        <Typography variant="body2">
                          <strong>MPAN/MPRN:</strong> {extractedData.accountInfo.mpanMprn}
                        </Typography>
                      )}
                    </Box>
                  </AccordionDetails>
                </Accordion>
              </Grid>
            )}

            {/* Billing Period */}
            {extractedData.billingPeriod && (
              <Grid item xs={12} md={6}>
                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Receipt color="primary" />
                      <Typography variant="h6">Billing Period</Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography variant="body2">
                        <strong>Statement Date:</strong> {formatDate(extractedData.billingPeriod.statementDate)}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Billing Start:</strong> {formatDate(extractedData.billingPeriod.billingStartDate)}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Billing End:</strong> {formatDate(extractedData.billingPeriod.billingEndDate)}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Due Date:</strong> {formatDate(extractedData.billingPeriod.dueDate)}
                      </Typography>
                    </Box>
                  </AccordionDetails>
                </Accordion>
              </Grid>
            )}

            {/* Usage Data */}
            {extractedData.usageData && (
              <Grid item xs={12} md={6}>
                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <ElectricBolt color="primary" />
                      <Typography variant="h6">Usage Data</Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {extractedData.usageData.electricity && (
                        <>
                          <Typography variant="body2">
                            <strong>Consumption:</strong> {extractedData.usageData.electricity.consumption} {extractedData.usageData.electricity.unit}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Current Reading:</strong> {extractedData.usageData.electricity.currentReading || 'N/A'}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Previous Reading:</strong> {extractedData.usageData.electricity.previousReading || 'N/A'}
                          </Typography>
                        </>
                      )}
                      {extractedData.usageData.gas && (
                        <>
                          <Typography variant="body2">
                            <strong>Gas Consumption:</strong> {extractedData.usageData.gas.consumption} {extractedData.usageData.gas.unit}
                          </Typography>
                        </>
                      )}
                    </Box>
                  </AccordionDetails>
                </Accordion>
              </Grid>
            )}

            {/* Financial Information */}
            {extractedData.financialInfo && (
              <Grid item xs={12}>
                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AttachMoney color="primary" />
                      <Typography variant="h6">Financial Information</Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="h6" color="primary" gutterBottom>
                        Total Amount Due: {formatCurrency(extractedData.financialInfo.totalAmountDue || 0)}
                      </Typography>
                    </Box>

                    {extractedData.financialInfo.chargesBreakdown && extractedData.financialInfo.chargesBreakdown.length > 0 && (
                      <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell><strong>Description</strong></TableCell>
                              <TableCell align="right"><strong>Amount</strong></TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {extractedData.financialInfo.chargesBreakdown.map((charge: any, index: number) => (
                              <TableRow key={index}>
                                <TableCell>{charge.description || 'N/A'}</TableCell>
                                <TableCell align="right">{formatCurrency(charge.amount || 0)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    )}
                  </AccordionDetails>
                </Accordion>
              </Grid>
            )}

            {/* Tariff Details */}
            {extractedData.tariffDetails && extractedData.tariffDetails.unitRates && (
              <Grid item xs={12}>
                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Settings color="primary" />
                      <Typography variant="h6">Tariff Details</Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell><strong>Description</strong></TableCell>
                            <TableCell align="right"><strong>Rate</strong></TableCell>
                            <TableCell align="right"><strong>Unit</strong></TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {extractedData.tariffDetails.unitRates.map((rate: any, index: number) => (
                            <TableRow key={index}>
                              <TableCell>{rate.description || 'N/A'}</TableCell>
                              <TableCell align="right">{formatCurrency(rate.rate || 0)}</TableCell>
                              <TableCell align="right">{rate.unit || 'N/A'}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </AccordionDetails>
                </Accordion>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
}
import React from 'react';
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Box from '@mui/material/Box';

export default function TransactionsPage() {
    React.useEffect(() => {
        window.scrollTo(0, 0)
    }, [])

    return (
        <>
            <Box display='flex' flexDirection='column' alignItems='center'>
                <Paper elevation={4} sx={{ width: '100%', borderRadius: 3 }}>
                    <Typography>
                        "Maintenance"
                    </Typography>
                </Paper>
            </Box>
        </>
    )
}

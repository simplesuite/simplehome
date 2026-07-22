import React from 'react';
import Box from '@mui/material/Box';

const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
});

export default function BudgetPage() {

    return (
        <>
            <Box display='flex' justifyContent='center' gap={3}>
                <Box display='flex' flexDirection='column' alignItems='center' sx={{ flex: '0 1 600px', width: '100%' }}>
                    Overview
                </Box>
            </Box>
        </>
    )
}

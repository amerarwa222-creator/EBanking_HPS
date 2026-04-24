# e-Banking API Testing Script
# Run all endpoint tests and display results

Write-Host "TEST 1: HEALTH CHECK" -ForegroundColor Green

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/health" -Method GET
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content | ConvertFrom-Json | ConvertTo-Json
}
catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`nTEST 2: LOGIN" -ForegroundColor Green

try {
    $body = @{
        requestInfo = @{
            requestUID = "test-001"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "system"
        }
        email = "john.doe@example.com"
        password = "hashed_password_1"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/auth/login" -Method POST -ContentType "application/json" -Body $body

    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content | ConvertFrom-Json | ConvertTo-Json
}
catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 3: GET CARD INFO ==========`n" -ForegroundColor Green

try {
    $body = @{TEST 3: GET CARD INFO" -ForegroundColor Green

try {
    $body = @{
        requestInfo = @{
            requestUID = "test-002"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "CUST001"
        }
        cardNumber = "4532123456789012"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/info" -Method GET -ContentType "application/json" -Body $body

    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $json = $response.Content | ConvertFrom-Json
    Write-Host "Card: $($json.cardHolderName)" -ForegroundColor Cyan
    Write-Host "Number: $($json.maskedPan)" -ForegroundColor Cyan
    Write-Host "Status: $($json.status)" -ForegroundColor Cyan
    Write-Host "Blocked: $($json.isBlocked)" -ForegroundColor Cyan
    Write-Host "Balance: $($json.account.balance) $($json.account.currency)" -ForegroundColor Cyan
}
catch {
    Write-Host "====== TEST 4: GET TRANSACTIONS ==========`n" -ForegroundColor Green

try {
    $body = @{TEST 4: GET TRANSACTIONS" -ForegroundColor Green

try {
    $body = @{
        requestInfo = @{
            requestUID = "test-003"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "CUST001"
        }
        cardNumber = "4532123456789012"
        startDate = "2024-01-01"
        endDate = "2024-04-24"
        page = 1
        pageSize = 3
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/transactions" -Method GET -ContentType "application/json" -Body $body

    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $json = $response.Content | ConvertFrom-Json
    Write-Host "Total Transactions: $($json.totalTransactions)" -ForegroundColor Cyan
    Write-Host "Page: $($json.page)/$($json.totalPages)" -ForegroundColor Cyan
    Write-Host "Transactions:" -ForegroundColor Yellow
    foreach ($txn in $json.transactions) {
        Write-Host "  - $($txn.description) - $($txn.amount) $($txn.currency) [$($txn.type)]" -ForegroundColor Gray
    }
}
catch {
    Write-Host "====== TEST 5: BLOCK CARD ==========`n" -ForegroundColor Green

try {
    $body = @{
        requestInfo = @{
            requestUID = "test-004"
            reTEST 5: BLOCK CARD" -ForegroundColor Green

try {
    $body = @{
        requestInfo = @{
            requestUID = "test-004"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "CUST001"
        }
        cardNumber = "4532987654321098"
        action = "BLOCK"
        blockType = "TEMPORARY"
        reason = "Test block"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/action" -Method POST -ContentType "application/json" -Body $body

    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $json = $response.Content | ConvertFrom-Json
    Write-Host "Card: $($json.maskedPan)" -ForegroundColor Cyan
    Write-Host "Action: $($json.action)" -ForegroundColor Cyan
    Write-Host "New Status: $($json.newStatus)" -ForegroundColor Cyan
    Write-Host "Previous Status: $($json.previousStatus)" -ForegroundColor Cyan
}
catch {
    Write-Host "
        requestInfo = @{
            requestUID = "test-005"
            reTEST 6: UNBLOCK CARD" -ForegroundColor Green

try {
    $body = @{
        requestInfo = @{
            requestUID = "test-005"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "CUST001"
        }
        cardNumber = "4532987654321098"
        action = "UNBLOCK"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/action" -Method POST -ContentType "application/json" -Body $body

    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $json = $response.Content | ConvertFrom-Json
    Write-Host "Card: $($json.maskedPan)" -ForegroundColor Cyan
    Write-Host "Action: $($json.action)" -ForegroundColor Cyan
    Write-Host "New Status: $($json.newStatus)" -ForegroundColor Cyan
}
catch {
    Write-Host "
        requestInfo = @{
            requestUID = "test-006"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "system"
        }
        email TEST 7: REGISTER NEW USER" -ForegroundColor Green

try {
    $body = @{
        requestInfo = @{
            requestUID = "test-006"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "system"
        }
        email = "testuser123@example.com"
        password = "SecurePassword123!"
        firstName = "Test"
        lastName = "User"
        dateOfBirth = "1990-01-15"
        phone = "+33612345678"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/auth/register" -Method POST -ContentType "application/json" -Body $body

    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $json = $response.Content | ConvertFrom-Json
    Write-Host "Customer ID: $($json.customerId)" -ForegroundColor Cyan
    Write-Host "Username: $($json.username)" -ForegroundColor Cyan
    Write-Host "Message: $($json.message)" -ForegroundColor Cyan
}
catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`nALL TESTS COMPLETE
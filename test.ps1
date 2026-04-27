Write-Host "========== TEST 1: HEALTH CHECK ==========" -ForegroundColor Green
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/health" -Method GET
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 2: LOGIN ==========" -ForegroundColor Green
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
    $response.Content
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 3: GET CARD INFO ==========" -ForegroundColor Green
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-002"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "CUST001"
        }
        cardNumber = "4532123456789012"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/info" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 4: GET TRANSACTIONS ==========" -ForegroundColor Green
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

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/transactions" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 5: BLOCK CARD ==========" -ForegroundColor Green
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-004"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "CUST001"
            institution = "Bank A"
        }
        cardNumber = "4532987654321098"
        action = "BLOCK"
        blockType = "TEMPORARY"
        reason = "Test block"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/action" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 6: UNBLOCK CARD ==========" -ForegroundColor Green
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-005"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "CUST001"
            institution = "Bank A"
        }
        cardNumber = "4532987654321098"
        action = "UNBLOCK"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/action" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 7: REGISTER NEW USER ==========" -ForegroundColor Green
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-006"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "system"
        }
        email = "newuser$(Get-Random)@example.com"
        password = "SecurePassword123"
        firstName = "New"
        lastName = "User"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/auth/register" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 8: CREATE CARD ==========" -ForegroundColor Green
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-007"
            requestDate = "2026-04-27T10:00:00Z"
            userID = "CUST001"
        }
        customerId = "CUST001"
        cardType = "DEBIT"
        cardProduct = "VISA_DEBIT"
        currency = "EUR"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/create" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== ALL TESTS COMPLETE ==========" -ForegroundColor Green

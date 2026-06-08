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
        reason = "LOST"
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
            requestUID = "8f41f747-9bf3-41c2-8b86-80d2a3997b69"
            requestDate = "2020-04-05T16:19:20"
            userID = "DIGITAL"
        }
        customerDetails = @{
            Demographicinf = @{
                clientCode = "CLI001"
                familyStatus = "M"
                gender = "M"
                birthDate = "1999-04-06"
                birthCountry = "Morocco"
                birthCity = "Casa"
                languageCode = "ENG"
                titleCode = "MR"
                familyName = "TEST"
                firstName = "TEST"
                account = "0001151"
                phone1 = @{
                    phoneType = "MOBILE"
                    phoneNumber = "111111"
                }
                email = "rrrr@gmail.com"
            }
            primaryAddress = @{
                addressLine1 = "M PrimaryAddress LINE 11111"
                addressLine2 = "M PrimaryAddress LINE 2"
                addressLine3 = "M PrimaryAddress LINE 3"
                addressLine4 = "M PrimaryAddress LINE 4"
                zipCode = "25000"
                cityCode = ""
                countryCode = "maroc"
            }
        }
    } | ConvertTo-Json -Depth 5

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/create" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 9: CREATE CARD - MISSING REQUIRED FIELD (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-009"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "DIGITAL"
        }
        customerDetails = @{
            Demographicinf = @{
                clientCode = "CLI001"
                familyStatus = "M"
                gender = "M"
                birthDate = "1999-04-06"
                birthCountry = "Morocco"
                birthCity = "Casa"
                languageCode = "ENG"
                titleCode = "MR"
                familyName = "TEST"
                firstName = "TEST"
                account = "0001151"
                phone1 = @{ phoneType = "MOBILE"; phoneNumber = "111111" }
                # email omitted intentionally
            }
            primaryAddress = @{ addressLine1 = "123 Test Street" }
        }
    } | ConvertTo-Json -Depth 5

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/create" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
    $response.Content
} catch {
    $errBody = $_.ErrorDetails.Message
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $errBody
}

Write-Host "`n========== TEST 10: CREATE CARD - EMPTY ADDRESS LINES (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-010"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "DIGITAL"
        }
        customerDetails = @{
            Demographicinf = @{
                clientCode = "CLI001"
                familyStatus = "M"
                gender = "M"
                birthDate = "1999-04-06"
                birthCountry = "Morocco"
                birthCity = "Casa"
                languageCode = "ENG"
                titleCode = "MR"
                familyName = "TEST"
                firstName = "TEST"
                account = "0001151"
                phone1 = @{ phoneType = "MOBILE"; phoneNumber = "111111" }
                email = "rrrr@gmail.com"
            }
            primaryAddress = @{
                addressLine1 = ""
                addressLine2 = ""
                addressLine3 = ""
                addressLine4 = ""
            }
        }
    } | ConvertTo-Json -Depth 5

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/create" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
    $response.Content
} catch {
    $errBody = $_.ErrorDetails.Message
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $errBody
}

Write-Host "`n========== TEST 11: BLOCK CARD - INVALID REASON + LOWERCASE ACTION (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-011"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "CUST001"
            institution = "Bank A"
        }
        cardNumber = "4532987654321098"
        action = "block"
        reason = "Test block"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/action" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
    $response.Content
} catch {
    $errBody = $_.ErrorDetails.Message
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $errBody
}

Write-Host "`n========== TEST 12: TRANSACTIONS - NO RESULTS IN DATE RANGE (expected 404 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-012"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "CUST001"
        }
        cardNumber = "4532123456789012"
        startDate = "2023-01-01"
        endDate = "2023-12-31"
        page = 1
        pageSize = 10
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/transactions" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
    $response.Content
} catch {
    $errBody = $_.ErrorDetails.Message
    Write-Host "Expected error received (404):" -ForegroundColor Green
    Write-Host $errBody
}

Write-Host "`n========== TEST 13: GET CUSTOMER CARDS (CUST001) ==========" -ForegroundColor Green
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/customers/CUST001/cards" -Method GET
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 14: GET CUSTOMER CARDS - NOT FOUND (expected 404 ERROR) ==========" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/customers/CUST999/cards" -Method GET
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
    $response.Content
} catch {
    $errBody = $_.ErrorDetails.Message
    Write-Host "Expected error received (404):" -ForegroundColor Green
    Write-Host $errBody
}

Write-Host "`n========== TEST 15: CREATE CARD - INVALID BIRTHDATE FORMAT (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{ requestUID = "test-015"; requestDate = "2024-04-24T10:00:00Z"; userID = "DIGITAL" }
        customerDetails = @{
            Demographicinf = @{
                clientCode = "CLI001"; familyStatus = "M"; gender = "M"
                birthDate = "06-04-1999"
                birthCountry = "Morocco"; birthCity = "Casa"; languageCode = "ENG"
                titleCode = "MR"; familyName = "TEST"; firstName = "TEST"; account = "0001151"
                phone1 = @{ phoneType = "MOBILE"; phoneNumber = "111111" }; email = "rrrr@gmail.com"
            }
            primaryAddress = @{ addressLine1 = "123 Test Street"; zipCode = "25000" }
        }
    } | ConvertTo-Json -Depth 5
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/create" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
} catch {
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $_.ErrorDetails.Message
}

Write-Host "`n========== TEST 16: CREATE CARD - INVALID TITLECODE (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{ requestUID = "test-016"; requestDate = "2024-04-24T10:00:00Z"; userID = "DIGITAL" }
        customerDetails = @{
            Demographicinf = @{
                clientCode = "CLI001"; familyStatus = "M"; gender = "M"; birthDate = "1999-04-06"
                birthCountry = "Morocco"; birthCity = "Casa"; languageCode = "ENG"
                titleCode = "DR"
                familyName = "TEST"; firstName = "TEST"; account = "0001151"
                phone1 = @{ phoneType = "MOBILE"; phoneNumber = "111111" }; email = "rrrr@gmail.com"
            }
            primaryAddress = @{ addressLine1 = "123 Test Street"; zipCode = "25000" }
        }
    } | ConvertTo-Json -Depth 5
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/create" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
} catch {
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $_.ErrorDetails.Message
}

Write-Host "`n========== TEST 17: CREATE CARD - INVALID EMAIL FORMAT (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{ requestUID = "test-017"; requestDate = "2024-04-24T10:00:00Z"; userID = "DIGITAL" }
        customerDetails = @{
            Demographicinf = @{
                clientCode = "CLI001"; familyStatus = "M"; gender = "M"; birthDate = "1999-04-06"
                birthCountry = "Morocco"; birthCity = "Casa"; languageCode = "ENG"; titleCode = "MR"
                familyName = "TEST"; firstName = "TEST"; account = "0001151"
                phone1 = @{ phoneType = "MOBILE"; phoneNumber = "111111" }
                email = "notanemail"
            }
            primaryAddress = @{ addressLine1 = "123 Test Street"; zipCode = "25000" }
        }
    } | ConvertTo-Json -Depth 5
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/create" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
} catch {
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $_.ErrorDetails.Message
}

Write-Host "`n========== TEST 18: CREATE CARD - INVALID PHONE NUMBER (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{ requestUID = "test-018"; requestDate = "2024-04-24T10:00:00Z"; userID = "DIGITAL" }
        customerDetails = @{
            Demographicinf = @{
                clientCode = "CLI001"; familyStatus = "M"; gender = "M"; birthDate = "1999-04-06"
                birthCountry = "Morocco"; birthCity = "Casa"; languageCode = "ENG"; titleCode = "MR"
                familyName = "TEST"; firstName = "TEST"; account = "0001151"
                phone1 = @{ phoneType = "MOBILE"; phoneNumber = "123" }
                email = "rrrr@gmail.com"
            }
            primaryAddress = @{ addressLine1 = "123 Test Street"; zipCode = "25000" }
        }
    } | ConvertTo-Json -Depth 5
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/create" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
} catch {
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $_.ErrorDetails.Message
}

Write-Host "`n========== TEST 19: CREATE CARD - EMPTY BIRTHCITY (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{ requestUID = "test-019"; requestDate = "2024-04-24T10:00:00Z"; userID = "DIGITAL" }
        customerDetails = @{
            Demographicinf = @{
                clientCode = "CLI001"; familyStatus = "M"; gender = "M"; birthDate = "1999-04-06"
                birthCountry = "Morocco"; birthCity = ""
                languageCode = "ENG"; titleCode = "MR"; familyName = "TEST"; firstName = "TEST"
                account = "0001151"; phone1 = @{ phoneType = "MOBILE"; phoneNumber = "111111" }
                email = "rrrr@gmail.com"
            }
            primaryAddress = @{ addressLine1 = "123 Test Street"; zipCode = "25000" }
        }
    } | ConvertTo-Json -Depth 5
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/create" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
} catch {
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $_.ErrorDetails.Message
}

Write-Host "`n========== TEST 20: CREATE CARD - EMPTY ZIPCODE (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{ requestUID = "test-020"; requestDate = "2024-04-24T10:00:00Z"; userID = "DIGITAL" }
        customerDetails = @{
            Demographicinf = @{
                clientCode = "CLI001"; familyStatus = "M"; gender = "M"; birthDate = "1999-04-06"
                birthCountry = "Morocco"; birthCity = "Casa"; languageCode = "ENG"; titleCode = "MR"
                familyName = "TEST"; firstName = "TEST"; account = "0001151"
                phone1 = @{ phoneType = "MOBILE"; phoneNumber = "111111" }; email = "rrrr@gmail.com"
            }
            primaryAddress = @{ addressLine1 = "123 Test Street"; zipCode = "" }
        }
    } | ConvertTo-Json -Depth 5
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/create" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
} catch {
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $_.ErrorDetails.Message
}

Write-Host "`n========== TEST 21: TRANSACTIONS - FUTURE DATE (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{ requestUID = "test-021"; requestDate = "2024-04-24T10:00:00Z"; userID = "CUST001" }
        cardNumber = "4532123456789012"
        startDate = "2030-01-01"
        endDate = "2030-12-31"
        page = 1; pageSize = 10
    } | ConvertTo-Json
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/transactions" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
} catch {
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $_.ErrorDetails.Message
}

Write-Host "`n========== TEST 22: TRANSACTIONS - INVALID DATE FORMAT (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{ requestUID = "test-022"; requestDate = "2024-04-24T10:00:00Z"; userID = "CUST001" }
        cardNumber = "4532123456789012"
        startDate = "01/01/2024"
        endDate = "04/24/2024"
        page = 1; pageSize = 10
    } | ConvertTo-Json
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/transactions" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
} catch {
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $_.ErrorDetails.Message
}

Write-Host "`n========== TEST 23: TRANSACTIONS - STARTDATE AFTER ENDDATE (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{ requestUID = "test-023"; requestDate = "2024-04-24T10:00:00Z"; userID = "CUST001" }
        cardNumber = "4532123456789012"
        startDate = "2024-12-31"
        endDate = "2024-01-01"
        page = 1; pageSize = 10
    } | ConvertTo-Json
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/transactions" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
} catch {
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $_.ErrorDetails.Message
}

Write-Host "`n========== TEST 24: CREATE CARD - DUPLICATE EMAIL (expected 409 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-024"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "DIGITAL"
        }
        customerDetails = @{
            Demographicinf = @{
                clientCode = "CLI001"
                familyStatus = "M"
                gender = "M"
                birthDate = "1999-04-06"
                birthCountry = "Morocco"
                birthCity = "Casa"
                languageCode = "ENG"
                titleCode = "MR"
                familyName = "TEST"
                firstName = "TEST"
                account = "0001151"
                phone1 = @{
                    phoneType = "MOBILE"
                    phoneNumber = "111111"
                }
                email = "rrrr@gmail.com"
            }
            primaryAddress = @{
                addressLine1 = "M PrimaryAddress LINE 11111"
                zipCode = "25000"
                countryCode = "maroc"
            }
        }
    } | ConvertTo-Json -Depth 5
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/create" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
    $response.Content
} catch {
    $errBody = $_.ErrorDetails.Message
    Write-Host "Expected error received (409):" -ForegroundColor Green
    Write-Host $errBody
}

Write-Host "`n========== TEST 25: CREATE CARD - VALID CARDTYPE (expected 201) ==========" -ForegroundColor Green
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-025"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "DIGITAL"
        }
        customerDetails = @{
            cardType = "PHYSICAL"
            Demographicinf = @{
                clientCode = "CLI025"; familyStatus = "M"; gender = "M"
                birthDate = "1990-06-15"; birthCountry = "France"; birthCity = "Lyon"
                languageCode = "FR"; titleCode = "MS"; familyName = "Dupont"
                firstName = "Sophie"; account = "0025001"
                phone1 = @{ phoneType = "MOBILE"; phoneNumber = "612345678" }
                email = "sophie.dupont@example.com"
            }
            primaryAddress = @{
                addressLine1 = "12 Rue de la Paix"; zipCode = "69001"; countryCode = "FR"
            }
        }
    } | ConvertTo-Json -Depth 5
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/create" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $parsed = $response.Content | ConvertFrom-Json
    Write-Host "cardType in response: $($parsed.cardType)" -ForegroundColor Green
    $response.Content
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 26: CREATE CARD - INVALID CARDTYPE (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-026"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "DIGITAL"
        }
        customerDetails = @{
            cardType = "DEBIT_PLATINUM"
            Demographicinf = @{
                clientCode = "CLI026"; familyStatus = "M"; gender = "M"
                birthDate = "1988-03-10"; birthCountry = "France"; birthCity = "Paris"
                languageCode = "FR"; titleCode = "MR"; familyName = "Bernard"
                firstName = "Luc"; account = "0026001"
                phone1 = @{ phoneType = "MOBILE"; phoneNumber = "698765432" }
                email = "luc.bernard@example.com"
            }
            primaryAddress = @{
                addressLine1 = "5 Avenue Victor Hugo"; zipCode = "75016"; countryCode = "FR"
            }
        }
    } | ConvertTo-Json -Depth 5
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/create" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
    $response.Content
} catch {
    $errBody = $_.ErrorDetails.Message
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $errBody
}

Write-Host "`n========== TEST 27: TRANSACTIONS - VERIFY ANALYTICS ==========" -ForegroundColor Green
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-027"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "CUST001"
        }
        cardNumber = "4532123456789012"
        page = 1
        pageSize = 5
    } | ConvertTo-Json
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/transactions" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $parsed = $response.Content | ConvertFrom-Json
    Write-Host "analytics.topCategory:    $($parsed.analytics.topCategory.category) ($($parsed.analytics.topCategory.total) EUR)" -ForegroundColor Cyan
    Write-Host "analytics.topMerchant:    $($parsed.analytics.topMerchant.merchant) ($($parsed.analytics.topMerchant.total) EUR)" -ForegroundColor Cyan
    Write-Host "analytics.insightMessage: $($parsed.analytics.insightMessage)" -ForegroundColor Cyan
    Write-Host "analytics.monthlyExpenses:" -ForegroundColor Cyan
    $parsed.analytics.monthlyExpenses.PSObject.Properties | ForEach-Object { Write-Host "  $($_.Name): $($_.Value) EUR" -ForegroundColor Cyan }
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 28: CARD INFO - VERIFY CARDTYPE ==========" -ForegroundColor Green
try {
    $body = @{
        requestInfo = @{
            requestUID = "test-028"
            requestDate = "2024-04-24T10:00:00Z"
            userID = "CUST001"
        }
        cardNumber = "4532123456789012"
    } | ConvertTo-Json
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/info" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $parsed = $response.Content | ConvertFrom-Json
    Write-Host "cardType: $($parsed.cardType)" -ForegroundColor Cyan
    $response.Content
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 29: ADMIN LOGIN ==========" -ForegroundColor Green
try {
    $body = @{ email = "admin@hps.ma"; password = "admin123" } | ConvertTo-Json
    $response = Invoke-WebRequest -Uri "http://localhost:3000/admin/login" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch { Write-Host "Error: $_" -ForegroundColor Red }

Write-Host "`n========== TEST 30: ADMIN STATS ==========" -ForegroundColor Green
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/admin/stats" -Method GET
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch { Write-Host "Error: $_" -ForegroundColor Red }

Write-Host "`n========== TEST 31: ADMIN GET CUSTOMERS ==========" -ForegroundColor Green
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/admin/customers" -Method GET
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch { Write-Host "Error: $_" -ForegroundColor Red }

Write-Host "`n========== TEST 32: ADMIN GET CARDS ==========" -ForegroundColor Green
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/admin/cards" -Method GET
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch { Write-Host "Error: $_" -ForegroundColor Red }

Write-Host "`n========== TEST 33: ADMIN ADD USER ==========" -ForegroundColor Green
try {
    $body = @{ firstName = "Test"; lastName = "Admin"; email = "testadmin$(Get-Random)@hps.ma"; password = "test123" } | ConvertTo-Json
    $response = Invoke-WebRequest -Uri "http://localhost:3000/admin/users/add" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $global:newCustomerId = ($response.Content | ConvertFrom-Json).customerId
    Write-Host "Created: $($global:newCustomerId)" -ForegroundColor Cyan
    $response.Content
} catch { Write-Host "Error: $_" -ForegroundColor Red }

Write-Host "`n========== TEST 34: ADMIN APPROVE USER (expected 400 - already ACTIVE) ==========" -ForegroundColor Yellow
try {
    $body = @{ customerId = $global:newCustomerId } | ConvertTo-Json
    $response = Invoke-WebRequest -Uri "http://localhost:3000/admin/users/approve" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
} catch {
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $_.ErrorDetails.Message
}

Write-Host "`n========== TEST 35: ADMIN DELETE USER ==========" -ForegroundColor Green
try {
    $body = @{ customerId = $global:newCustomerId } | ConvertTo-Json
    $response = Invoke-WebRequest -Uri "http://localhost:3000/admin/users/delete" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch { Write-Host "Error: $_" -ForegroundColor Red }

Write-Host "`n========== TEST 36: DELETE CARD - INACTIVE WITH 0 BALANCE (expected 200 SUCCESS) ==========" -ForegroundColor Green
try {
    # Create a fresh VIRTUAL card first (always INACTIVE, balance 0)
    $createBody = @{
        requestInfo = @{ requestUID = "test-029a"; requestDate = "2024-04-24T10:00:00Z"; userID = "CUST001" }
        customerId = "CUST001"
        cardType = "VIRTUAL"
    } | ConvertTo-Json
    $createResp = Invoke-WebRequest -Uri "http://localhost:3000/cards/create-for-customer" -Method POST -ContentType "application/json" -Body $createBody
    $tempCard = ($createResp.Content | ConvertFrom-Json).cardNumber

    $body = @{
        requestInfo = @{ requestUID = "test-029b"; requestDate = "2024-04-24T10:00:00Z"; userID = "CUST001" }
        cardNumber = $tempCard
    } | ConvertTo-Json
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/delete" -Method POST -ContentType "application/json" -Body $body
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    $response.Content
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n========== TEST 37: DELETE CARD - ACTIVE CARD (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{ requestUID = "test-030"; requestDate = "2024-04-24T10:00:00Z"; userID = "CUST001" }
        cardNumber = "4532123456789012"
    } | ConvertTo-Json
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/delete" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
    $response.Content
} catch {
    $errBody = $_.ErrorDetails.Message
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $errBody
}

Write-Host "`n========== TEST 38: DELETE CARD - BALANCE > 0 (expected 400 ERROR) ==========" -ForegroundColor Yellow
try {
    $body = @{
        requestInfo = @{ requestUID = "test-031"; requestDate = "2024-04-24T10:00:00Z"; userID = "CUST003" }
        cardNumber = "4532456789012345"
    } | ConvertTo-Json
    $response = Invoke-WebRequest -Uri "http://localhost:3000/cards/delete" -Method POST -ContentType "application/json" -Body $body
    Write-Host "UNEXPECTED SUCCESS - Status: $($response.StatusCode)" -ForegroundColor Red
    $response.Content
} catch {
    $errBody = $_.ErrorDetails.Message
    Write-Host "Expected error received (400):" -ForegroundColor Green
    Write-Host $errBody
}

Write-Host "`n========== ALL TESTS COMPLETE ==========" -ForegroundColor Green

var scsUpdateLocationSS = {

    RECORD_TYPE_LINE_ID: {
        assemblybuild: ['component'],
        vendorbill: ['item', 'expense'],
        vendorcredit: ['item', 'expense'],
        vendorpayment: ['item'],
        cashrefund: ['item'],
        creditcardcharge: ['item', 'expense'],
        check: ['item', 'expense'],
        creditcardrefund: ['item', 'expense'],
        creditmemo: ['item'],
        deposit: [''],
        expensereport: ['expense'],
        inventoryadjustment: ['inventory'],
        inventoryworksheet: [''],
        invoice: ['item', 'expcost'],
        itemfulfillment: ['item'],
        itemreceipt: ['item'],
        journalentry: ['line'],
        customerpayment: [''],
        purchaseorder: ['item', 'expense'],
        salesorder: ['item'],
        vendorreturnauthorization: ['item', 'expense'],
        workorder: ['items'],
    },

    SEGMENT_LOCATIONS_MAP: {
        1: 1, // Austin
        2: 6, // Dallas
        3: 2, // FW
        4: 5, // Lewisville
        5: 4, // SA
        6: 3, // Temple
        7: 7, // Corporate
        8: 9   // Design Services
    },

    init: function(){
        
        // Search for transactions with BODY location needing to be updated
        var transactionSearch = scsLibrary.search("transaction",
            [
                ["formulanumeric: CASE WHEN {custbody_cseg_branch} IS NOT NULL AND ( {custbody_cseg_branch} != {location} OR {location} IS NULL) THEN 1 ELSE 0 END","equalto","1"], 
                "AND", 
                ["mainline","is","T"],
                "AND", 
                ["number","isnotempty",""],
                "AND", 
                ["memorized","is","F"]                               
            ], 
            [
                new nlobjSearchColumn("internalid"), 
                new nlobjSearchColumn("tranid"), 
                new nlobjSearchColumn("formulatext").setFormula("{recordtype}"), 
                new nlobjSearchColumn("custbody_cseg_branch"), 
                new nlobjSearchColumn("location")
            ]
        );

        if(transactionSearch){
            for(var i = 0; i < transactionSearch.length; i++){
                var recordId = transactionSearch[i].getId();
                var recordType = transactionSearch[i].getValue('formulatext');
    
                var record = nlapiLoadRecord(recordType, recordId);
    
                var branchBody = transactionSearch[i].getValue('custbody_cseg_branch')

                try{
                    if(branchBody){
                        record = this.updateTransactionLocation(record, recordType);
                        nlapiSubmitRecord(record, null, true);
                        nlapiLogExecution('debug', 'Submitted record type / record id', recordType + ' / ' + record.getId());
                    }
                } catch(error){
                    if (error instanceof nlobjError) {
                        var errorMsg = "Code: " + error.getCode() + " Details: " + error.getDetails();
                        nlapiLogExecution('error', 'An error occurred. Record ' + recordId + ' Record Type: ' + recordType, errorMsg);
                    }
                    else {
                        nlapiLogExecution('error', 'An unknown error occurred. Record ' + recordId + ' Record Type: ' + recordType, error.toString());
                    }  
                }
    
                nlapiGetContext().setPercentComplete(i / transactionSearch.length * 100 / 3);
                if (nlapiGetContext().getRemainingUsage() < 100) {
                    nlapiYieldScript();
                }
            }
        }
        

        // Search for transactions with Line level location needing to be updated
        var transactionLineSearch = scsLibrary.search("transaction",
            [
                ["formulanumeric: CASE WHEN {custcol_cseg_branch} IS NOT NULL AND ( {location} IS NULL OR {custcol_cseg_branch} !={location}) THEN 1 ELSE 0 END","equalto","1"], 
                "AND", 
                ["mainline","is","F"],
                "AND", 
                ["number","isnotempty",""],
                "AND", 
                ["memorized","is","F"]                      
            ], 
            [
                new nlobjSearchColumn("internalid",null,"GROUP").setSort(false), 
                new nlobjSearchColumn("tranid",null,"GROUP"), 
                new nlobjSearchColumn("custcol_cseg_branch",null,"GROUP"), 
                new nlobjSearchColumn("formulatext",null,"GROUP").setFormula("{recordtype}")
            ]
        );

        if(transactionLineSearch){
            for(var i = 0; i < transactionLineSearch.length; i++){
                var recordId = transactionLineSearch[i].getValue('internalid', null, 'GROUP');
                var recordType = transactionLineSearch[i].getValue('formulatext', null, 'GROUP');
    
                var record = nlapiLoadRecord(recordType, recordId);
    
                var branchLine = transactionLineSearch[i].getValue('custcol_cseg_branch', null, 'GROUP')

                if(branchLine){
                    try{
                        record = this.updateTransactionLines(record, recordType);
                        nlapiSubmitRecord(record, null, true);
                        nlapiLogExecution('debug', 'Submitted record type / record id', recordType + ' / ' + record.getId());
                    } catch(error){
                        if (error instanceof nlobjError) {
                            var errorMsg = "Code: " + error.getCode() + " Details: " + error.getDetails();
                            nlapiLogExecution('error', 'An error occurred. Record ' + recordId + ' Record Type: ' + recordType, errorMsg);
                        }
                        else {
                            nlapiLogExecution('error', 'An unknown error occurred. Record ' + recordId + ' Record Type: ' + recordType, error.toString());
                        }  
                    }
                }

                nlapiGetContext().setPercentComplete(i / transactionLineSearch.length * 100 / 3);
                if (nlapiGetContext().getRemainingUsage() < 100) {
                    nlapiYieldScript();
                }
            }
        }
        

        // Separate search for journal entry line items because the main line = F returns no lines for JEs.
        var journalEntrySearch = scsLibrary.search("journalentry",
            [
                ["formulanumeric: CASE WHEN {custcol_cseg_branch} IS NOT NULL AND ( {location} IS NULL OR {custcol_cseg_branch} !={location}) THEN 1 ELSE 0 END","equalto","1"], 
                "AND", 
                ["type","anyof","Journal"],
                "AND",
                ["isreversal", "isnot", "T"]
            ], 
            [
                new nlobjSearchColumn("internalid",null,"GROUP"), 
                new nlobjSearchColumn("tranid",null,"GROUP"), 
                new nlobjSearchColumn("formulatext",null,"GROUP").setFormula("{recordtype}")
            ]
        );

        if(journalEntrySearch){
            
            for(var i = 0; i < journalEntrySearch.length; i++){
                var recordId = journalEntrySearch[i].getValue('internalid', null, 'GROUP');
                var recordType = journalEntrySearch[i].getValue('formulatext', null, 'GROUP');
    
                var record = nlapiLoadRecord(recordType, recordId);
                try{
                    record = this.updateTransactionLines(record, recordType);
                    nlapiSubmitRecord(record, null, true);
                    nlapiLogExecution('debug', 'Submitted record type / record id', recordType + ' / ' + record.getId()); 
                    
                } catch(error){
                    if (error instanceof nlobjError) {
                        var errorMsg = "Code: " + error.getCode() + " Details: " + error.getDetails();
                        nlapiLogExecution('error', 'An error occurred. Record ' + recordId + ' Record Type: ' + recordType, errorMsg);
                    }
                    else {
                        nlapiLogExecution('error', 'An unknown error occurred. Record ' + recordId + ' Record Type: ' + recordType, error.toString());
                    }  
                }

                nlapiGetContext().setPercentComplete(i / journalEntrySearch.length * 100 / 3);
                if (nlapiGetContext().getRemainingUsage() < 100) {
                    nlapiYieldScript();
                }
            }
        }
    },

    updateTransactionLocation: function(record, recordType){

        // Get the segment body level
        var segment = record.getFieldValue('custbody_cseg_branch');
        var locationId = this.SEGMENT_LOCATIONS_MAP[segment];
        if(segment){
            // Set the location body level
            record.setFieldValue('location', locationId);
            nlapiLogExecution('debug', 'Updating Body of Record ID: ' + record.getId() + ' Record Type: ' + recordType);
            return record;
        }
        
    },

    updateTransactionLines: function(record, recordType){

        var lineTypes = this.RECORD_TYPE_LINE_ID[recordType];

        nlapiLogExecution('debug', 'Line Types ' + recordType, JSON.stringify(lineTypes));

        for(var i = 0; i < lineTypes.length; i++){
            var lineCount = record.getLineItemCount(lineTypes[i]);
            nlapiLogExecution('debug', 'Line Count ' + lineCount);
            for(var j = 1; j <= lineCount; j++){
                // Get the segment
                var segment = record.getLineItemValue(lineTypes[i], 'custcol_cseg_branch', j);
                var locationId = this.SEGMENT_LOCATIONS_MAP[segment];
                if(segment){
                    // Set the location
                    record.setLineItemValue(lineTypes[i], 'location', j, locationId);
                }
            }
        }
        nlapiLogExecution('debug', 'Updating Lines of Record ID: ' + record.getId() + ' Record Type: ' + recordType);
        return record;
    }
}
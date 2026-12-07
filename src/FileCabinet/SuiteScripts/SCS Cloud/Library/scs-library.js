var scsLibrary = {

    /**
     * This function handles running any search, either a saved search or a custom, once off search. It grabs results
     * 1000 rows at a time until all results have been gathered.
     *
     * @param recordType - Record Type to run a search against.
     * @param filters - A single filter or array of filters for the search.
     * @param columns - A single column or array of columns to return.
     * @param savedSearch - Name of the saved search to execute
     * @returns {Array}
     */
    search: function(recordType, filters, columns, savedSearch) {
        var results = [];

        var count = 1000;
        var init  = true;
        var min   = 0;
        var max   = 1000;
        if (savedSearch) {
            // Run an existing saved search
            var search = nlapiLoadSearch(recordType, savedSearch);
            if (filters) {
                search.addFilters(filters);
            }
            if (columns) {
                search.addColumns(columns);
            }

        } else {
            // Create a new, once off search
            var search = nlapiCreateSearch(recordType, filters, columns);
        }

        // Run the search and get all results
        var rs = search.runSearch();
        while (count == 1000 || init) {

            var resultSet = rs.getResults(min, max);
            results = results.concat(resultSet);
            min = max;
            max += 1000;

            init  = false;
            count = resultSet.length;
        }

        return results;
    },

    /**
     * Checks if a Purchase Order is a Drop Shipment PO
     *
     * @param purchaseOrderId
     * @returns {boolean}
     */
    isDropshipPO: function(purchaseOrderId) {

        if (!purchaseOrderId) return false;

        var filter = new nlobjSearchFilter('internalid', null, 'is', purchaseOrderId);
        var results = nlapiSearchRecord('purchaseorder', 'customsearch_dropship_pos', filter);

        if (results != null && results.length > 0) {
            return true;
        } else {
            return false;
        }
    },

    /**
     * Checks if a Purchase Order is a Special Order PO
     *
     * @param purchaseOrderId
     * @returns {boolean}
     */
    isSpecialOrderPO: function(purchaseOrderId) {

        if (!purchaseOrderId) return false;

        var filter = new nlobjSearchFilter('internalid', null, 'is', purchaseOrderId);
        var results = nlapiSearchRecord('purchaseorder', 'customsearch_special_order_pos', filter);

        if (results != null && results.length > 0) {
            return true;
        } else {
            return false;
        }
    },

    /**
     * Returns the transaction type of the provided Item ID. This can be used if you need to load an item from an
     * Item ID but do not know the type of item.
     *
     * @param id
     */
    getItemType: function (id) {

        var type = nlapiLookupField('item', id, 'type');

        return this.mapItemType(type);
    },

    /**
     * Returns the Map Type name as used for loading records, based on Netsuite's saved Internal ID of the
     * Transaction Type.
     */
    mapItemType: function (itemType) {

        var itemTypeMap = {
            service: 'serviceitem',
            invtpart: 'inventoryitem',
            group: 'itemgroup',
            noninvtpart: 'noninventoryitem',
            kit: 'kititem',
            assembly: 'assemblyitem'
        };

        itemType = itemType.toLowerCase();

        return itemTypeMap.hasOwnProperty(itemType) ? itemTypeMap[itemType] : false;
    },

    /**
     * Returns the transaction type of the provided transaction ID. This can be used to find out the Created From
     * (createdfrom) type.
     *
     * @param transactionId
     * @returns {*}
     */
    getTransactionType: function(transactionId) {

        var type = nlapiLookupField('transaction', transactionId, 'type');

        return this.mapTransactionType(type);
    },

    /**
     * Returns the Transaction Type name as used for loading records, based on Netsuite's saved Internal ID of the
     * Transaction Type.
     *
     * Example: A value of "PurchOrd" would return "purchaseorder".
     *
     * NOTE: This map is not complete and may need updating for some of the transaction types.
     *
     * @param transactionTypeInteral
     */
    mapTransactionType: function(transactionTypeInteral) {

        var transactionTypeMap = {
            build: 'assemblybuild',
            unbuild: 'assemblyunbuild',
            vendbill: 'bill',
            vendcard: 'billccard',
            vendcred: 'billcredit',
            binwksht: 'binputawayworksheet',
            bintrnfr: 'bintransfer',
            vendpymt: 'billpayment',
            cashrfnd: 'cashrefund',
            cashsale: 'cashsale',
            cardrfnd: 'ccardrefund',
            check: 'check',
            commissn: 'commission',
            cardchrg: 'creditcard',
            custcred: 'creditmemo',
            fxreval: 'currencyrevaluation',
            custdep: 'customerdeposit',
            custrfnd: 'customerrefund',
            deposit: 'deposit',
            depappl: 'depositapplication',
            exprept: 'expensereport',
            invadjst: 'inventoryadjustment',
            invcount: 'inventorycount',
            invdistr: 'inventorydistribution',
            invtrnfr: 'inventorytransfer',
            invwksht: 'inventoryworksheet',
            custinvc: 'invoice',
            itemship: 'itemfulfillment',
            itemrcpt: 'itemreceipt',
            journal: 'journal',
            opprtnty: 'opportunity',
            custpymt: 'payment',
            purchord: 'purchaseorder',
            estimate: 'quote',
            rtnauth: 'returnauthorization',
            salesord: 'salesorder',
            taxpymt: 'salestaxpayment',
            custchrg: 'statementcharge',
            transfer: 'transfer',
            trnfrord: 'transferorder',
            vendauth: 'vendorreturnauthorization',
            workord: 'workorder'
        };

        transactionTypeInteral = transactionTypeInteral.toLowerCase();

        return transactionTypeMap.hasOwnProperty(transactionTypeInteral) ? transactionTypeMap[transactionTypeInteral] : false;
    },

    /**
     * A parseFloat function that returns 0 if the value is not a number.
     *
     * @param value
     * @returns {*}
     */
    parseFloat: function (value) {

        value = parseFloat(value);

        return isNaN(value) ? 0 : value;
    },

    /**
     * A parseInt function that returns 0 if the value is not a number.
     *
     * @param value
     * @returns {*}
     */
    parseInt: function (value) {

        value = parseInt(value);

        return isNaN(value) ? 0 : value;
    },

    /**
     * This function formats a number into a currency type with thousands separator.
     * 
     * 
     */
    formatMoney: function (n, c, d, t) {
        var c = isNaN(c = Math.abs(c)) ? 2 : c,
          d = d == undefined ? "." : d,
          t = t == undefined ? "," : t,
          s = n < 0 ? "-" : "",
          i = String(parseInt(n = Math.abs(Number(n) || 0).toFixed(c))),
          j = (j = i.length) > 3 ? j % 3 : 0;
      
        return s + (j ? i.substr(0, j) + t : "") + i.substr(j).replace(/(\d{3})(?=\d)/g, "$1" + t) + (c ? d + Math.abs(n - i).toFixed(c).slice(2) : "");
    }
};
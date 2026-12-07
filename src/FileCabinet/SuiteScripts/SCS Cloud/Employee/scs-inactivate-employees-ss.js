scsInactivateEmployeesSS = {
    init: function(){
        var latestEmployeeCSVUpdateDate = this.getLatestEmployeeCSVUpdateDate();
        if(latestEmployeeCSVUpdateDate){
            this.inactivateEmployees(latestEmployeeCSVUpdateDate);
        }
    },

    getLatestEmployeeCSVUpdateDate: function(){

        var filters = [];   
        filters.push(["custentity_scs_last_csv_update_date","isnotempty",""])

        var columns = [];
        columns.push( new nlobjSearchColumn("custentity_scs_last_csv_update_date",null,"MAX"));

        var maxDateSearch = scsLibrary.search('employee', filters, columns, null);
        if(maxDateSearch){
            return maxDateSearch[0].getValue("custentity_scs_last_csv_update_date",null,"MAX");
        }
        else{
            return null;
        }
    },

    inactivateEmployees: function(date){    

        var filters = []
        filters.push(["custentity_scs_last_csv_update_date","before",date])

        var columns = [];


        var employeeSearch = scsLibrary.search("employee",filters, columns, null);

        if(employeeSearch){
            for(var i = 0; i < employeeSearch.length; i++){
                var employeeId = employeeSearch[i].getId();
                nlapiSubmitField('employee', employeeId, ['giveaccess', 'isinactive'], ["F", "T"]); // Removes access and inactivates the record
            }
        }
    }
}
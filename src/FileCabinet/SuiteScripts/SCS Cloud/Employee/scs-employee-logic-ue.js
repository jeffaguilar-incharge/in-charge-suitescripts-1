scsEmployeeLogicUE = {
    beforeSubmit: function(){
        var context = nlapiGetContext().getExecutionContext();
        if(context == 'csvimport'){
            this.setLastCSVUpdateDate();
        }
    },

    setLastCSVUpdateDate: function(){
        var today = new Date();
        var todayString = nlapiDateToString(today);

        nlapiSetFieldValue('custentity_scs_last_csv_update_date', todayString);
    }
}
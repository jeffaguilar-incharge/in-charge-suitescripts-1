scsPurchaseOrderCE = {

    g_Branch: '',

    pageInit: function(type){
        if(type == 'edit'){
            this.setBranch();
        }
    },

    postSourcing: function(type, name, linenum){
        if(name == 'entity'){
            nlapiSetFieldValue('custbody_cseg_branch', this.g_Branch);
        }
    },

    setBranch: function(){
        this.g_Branch = nlapiGetFieldValue('custbody_cseg_branch');
    }
}
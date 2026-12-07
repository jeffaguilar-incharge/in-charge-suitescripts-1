var scsSalesOrderCE = {

    ALERT_MESSAGE: "You do not have permission to modify this field",
    ALERT_LINE_MESSAGE: "You do not have permission to add/modify lines",
    ROLES_TO_VALIDATE: [],
    FIELDS_TO_VALIDATE: [],
    CURRENT_RECORD: null,

    pageInit: function(type){
        var validateRoles = nlapiGetContext().getSetting('SCRIPT', 'custscript_validate_roles');
        var validateFields = nlapiGetContext().getSetting('SCRIPT', 'custscript_validate_fields');

        if(type == 'edit'){
            scsSalesOrderCE.CURRENT_RECORD = nlapiLoadRecord(nlapiGetRecordType(), nlapiGetRecordId());
        }
        
        if(validateRoles){
            scsSalesOrderCE.ROLES_TO_VALIDATE = validateRoles.split(',');
            scsSalesOrderCE.FIELDS_TO_VALIDATE = validateFields.split(',');
        }
    },

    fieldChanged: function(type, name, linenum){

        if(name == 'custbody_ic_cust_builder_list'){
            this.setCustomerField(name);
        }
        if(type == null){
            this.validateFieldChange(name);
        }
    },

    validateFieldChange: function(name){

        /**
         * The validation strategy: if the current user's role is in the list of roles to validate, we check if the current field
         * being modified is in the list of allowed fields. If so, we return true, otherwise, false.
        */
       
        if(scsSalesOrderCE.ROLES_TO_VALIDATE.length > 0){
            var currentRole = nlapiGetContext().getRole();
            if(scsSalesOrderCE.ROLES_TO_VALIDATE.indexOf(currentRole) > -1 && scsSalesOrderCE.FIELDS_TO_VALIDATE.length > 0){
                if(scsSalesOrderCE.FIELDS_TO_VALIDATE.indexOf(name) == -1){
                    alert(scsSalesOrderCE.ALERT_MESSAGE);
                    // Reset the field to original value
                    if(this.CURRENT_RECORD){
                        var fieldValue = this.CURRENT_RECORD.getFieldValue(name);
                        nlapiSetFieldValue(name, fieldValue, false);
                    }
                }
            }
        }
    },

    validateLine: function(type){
        if(scsSalesOrderCE.ROLES_TO_VALIDATE.length > 0){
            alert(this.ALERT_LINE_MESSAGE);
            return false;
        }
    },

    setCustomerField: function(name){
        nlapiSetFieldValue('entity', nlapiGetFieldValue(name));
    }
}
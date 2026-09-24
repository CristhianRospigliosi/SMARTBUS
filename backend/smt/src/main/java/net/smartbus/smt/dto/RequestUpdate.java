package net.smartbus.smt.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor 
public class RequestUpdate {
    
    Long id;
    String fild;
    String value;

}

# C (programming language)

C is a **general-purpose programming language** created in the 1970s by *Dennis Ritchie*. By design, C gives the programmer relatively direct access to the features of the typical [CPU](https://en.wikipedia.org/wiki/Central_processing_unit) architecture, customized for the target instruction set. It has been and continues to be used to implement [**operating systems**](https://en.wikipedia.org/wiki/Operating_system) (especially [kernels](https://en.wikipedia.org/wiki/Kernel_(operating_system))), device drivers, and protocol stacks, but its use in application software has been decreasing. **C** is used on computers that range from the largest supercomputers to the smallest microcontrollers and [embedded systems](https://en.wikipedia.org/wiki/Embedded_system).

---

## Characteristics

The C language exhibits the following characteristics:

- Free-form source code
- Semicolons terminate statements
- Curly braces group statements into blocks
- Executable code is contained in functions (no script-like syntax)
- Parameters are passed by value; pass by-reference is achieved by passing a pointer to a value
- Relatively small number of keywords
- Control flow constructs, including ```if```, ```for```, ```do```, ```while```, and ```switch```
- Arithmetic, bitwise, and logic operators, including ```+```,```+=```,```++```,```&```,```||```
- Multiple assignments may be performed in a single statement
- User-defined identifiers are not distinguished from keywords (i.e., by a sigil)
- A variable declared inside a block is accessible only in that block and only below the declaration
- A function return value can be ignored
- A function cannot be nested inside a function, but some translators support this
- Run-time polymorphism may be achieved using function pointers
- Supports recursion
- Data typing is static, but weakly enforced; all variables have a type, but implicit conversion between primitive types weakens the separation of the different types
- User-defined data types allow for aliasing a data type specifier
- Syntax for [array](https://en.wikipedia.org/wiki/Array_(data_type)) definition and access is via square bracket notation, for example ``` month[11] ```. Indexing is defined in terms of pointer arithmetic. Whole arrays cannot be copied or compared without custom or library code
- User-defined structure types allow related data elements to be passed and copied as a unit although two structures cannot be compared without custom code to compare each field